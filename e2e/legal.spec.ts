import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

test.describe("legal page", () => {
  test("has exactly the four required sections, in order", async ({ page }) => {
    await page.goto("/legal");
    const ids = await page.locator(".legal-prose > section").evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual(["privacy", "terms", "cookies", "data-requests"]);
    const headings = await page.locator(".legal-prose > section > h2").allTextContents();
    expect(headings).toEqual(["Privacy", "Terms", "Cookies and browser storage", "Data requests"]);
  });

  test("names the actual providers and describes the business accurately", async ({ page }) => {
    await page.goto("/legal");
    const text = (await page.locator("main").textContent()) ?? "";
    for (const provider of ["Brevo", "Upstash", "Vercel", "Google (Gmail)", "WhatsApp (Meta)"]) expect(text).toContain(provider);
    expect(text).toContain("unregistered business brand operating in Nigeria");
    expect(text).not.toMatch(/incorporated in|CAC-registered|registered company|limited company|registration number/i);
  });

  test("privacy requests go to the published email, with the right contact details", async ({ page }) => {
    await page.goto("/legal");
    const requests = page.locator('section[id="data-requests"]');
    await expect(requests.getByRole("link", { name: "Privacy enquiries" })).toHaveAttribute("href", "mailto:rayneops.hq@gmail.com?subject=Privacy%20request");
    await expect(requests.getByRole("link", { name: "Email us" })).toHaveAttribute("href", "mailto:rayneops.hq@gmail.com");
    await expect(requests.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/2348070804833");
    expect((await requests.textContent()) ?? "").toMatch(/copy[\s\S]*correct or delete[\s\S]*regulator/);
  });

  test("shows descriptive contact links instead of raw details, in /legal and the footer", async ({ page }) => {
    await page.goto("/legal");
    const footer = page.getByRole("contentinfo");
    const visible = `${await page.locator("main").innerText()} ${await footer.innerText()}`;
    expect(visible).not.toContain("rayneops.hq@gmail.com");
    expect(visible).not.toContain("234 807");
    await expect(footer.getByRole("link", { name: "Email us" })).toHaveAttribute("href", "mailto:rayneops.hq@gmail.com");
    await expect(footer.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", "https://wa.me/2348070804833");
  });

  test("has no form and no newsletter or subscription content", async ({ page }) => {
    await page.goto("/legal");
    await expect(page.locator("main form")).toHaveCount(0);
    const text = (await page.locator("main").textContent()) ?? "";
    expect(text).not.toMatch(/newsletter|insights|unsubscri|mailing list|subscriber|subscription|suppression|early.access|legacy database/i);
  });

  test("the enquiry form offers no privacy-request option", async ({ page }) => {
    await page.goto("/contact");
    const options = await page.getByLabel("Service interest").locator("option").allTextContents();
    expect(options.join(" ")).not.toMatch(/privacy|data request/i);
  });

  test("makes no unsupported retention, deadline, tracking or compliance claim", async ({ page }) => {
    await page.goto("/legal");
    const text = (await page.locator("main").textContent()) ?? "";
    expect(text).not.toMatch(/\b\d+[- ](hours?|months?|years?)\b/i);
    expect(text).not.toMatch(/within \d+ (business |working )?days/i);
    expect(text).not.toMatch(/legitimate interest|lawful basis|governing law|certified|ISO 27001|SOC 2|fully compliant|GDPR|NDPA/i);
    expect(text).not.toMatch(/(open|click) tracking is (disabled|off)|do(es)? not track opens/i);
    expect(text).toContain("may record whether an email was delivered, opened or clicked");
  });
});

test.describe("runtime storage matches what /legal says", () => {
  test("no cookies are set and no response sends Set-Cookie", async ({ page, context }) => {
    const setCookies: string[] = [];
    page.on("response", (response) => {
      const header = response.headers()["set-cookie"];
      if (header) setCookies.push(`${response.url()}: ${header}`);
    });
    for (const path of PAGES) await page.goto(path);
    expect(setCookies).toEqual([]);
    expect(await context.cookies()).toEqual([]);
  });

  test("the enquiry endpoint sets no cookie", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: {}, headers: { "x-forwarded-for": "198.51.100.20" } });
    expect(response.headers()["set-cookie"]).toBeUndefined();
  });

  test("nothing is written to local or session storage", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      const stored = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length }));
      expect(stored, path).toEqual({ local: 0, session: 0 });
    }
  });

  test("no third-party requests are made and no consent banner is shown", async ({ page }) => {
    const external: string[] = [];
    page.on("request", (request) => {
      const { hostname, protocol } = new URL(request.url());
      if (protocol.startsWith("http") && hostname !== "localhost") external.push(request.url());
    });
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: "networkidle" });
      await expect(page.getByText(/accept (all )?cookies/i)).toHaveCount(0);
    }
    expect(external).toEqual([]);
  });
});
