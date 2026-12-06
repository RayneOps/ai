import { expect, test, type Page } from "@playwright/test";

// The E2E server has blank Brevo and Upstash credentials, so no real email or Redis call is possible.

async function fillForm(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Ada Example");
  await page.getByLabel("Email", { exact: true }).fill("ada@example.com");
  await page.getByLabel("Service interest").selectOption("business-automation");
  await page.getByLabel(/Project description/).fill("We answer every enquiry by hand and lose track of follow-up.");
  await page.getByRole("checkbox").check();
}

const SEND = { name: "Send enquiry" };

test.describe("enquiry form in the browser", () => {
  test("has no budget field and no marketing opt-in", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByLabel(/budget/i)).toHaveCount(0);
    expect(await page.locator("form").textContent()).not.toMatch(/newsletter|budget/i);
    await expect(page.getByRole("checkbox")).toHaveCount(1);
  });

  test("shows validation errors and sends nothing", async ({ page }) => {
    let called = false;
    await page.route("**/api/enquiry", (route) => {
      called = true;
      return route.abort();
    });
    await page.goto("/contact");
    await page.getByRole("button", SEND).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("Please check");
    await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
    expect(called).toBe(false);
  });

  test("mocked success shows confirmation", async ({ page }) => {
    await page.route("**/api/enquiry", (route) => route.fulfill({ status: 201, json: { ok: true, message: "Thank you. Your enquiry has been sent, and we will reply by email.", acknowledgementSent: true } }));
    await page.goto("/contact");
    await fillForm(page);
    await page.getByRole("button", SEND).click();
    await expect(page.getByRole("status")).toContainText("Enquiry sent");
  });

  for (const [label, status, code] of [
    ["delivery failure", 502, "delivery_failed"],
    ["abuse protection unavailable", 503, "service_unavailable"],
    ["rate limit", 429, "rate_limited"],
  ] as const) {
    test(`mocked ${label} shows the message and keeps the entry`, async ({ page }) => {
      await page.route("**/api/enquiry", (route) => route.fulfill({ status, json: { ok: false, code, message: "Please email rayneops.hq@gmail.com directly." } }));
      await page.goto("/contact");
      await fillForm(page);
      await page.getByRole("button", SEND).click();
      await expect(page.locator("form").getByRole("alert")).toContainText("rayneops.hq@gmail.com");
      await expect(page.getByLabel("Name", { exact: true })).toHaveValue("Ada Example");
      await expect(page.getByText("Enquiry sent")).toHaveCount(0);
    });
  }

  test("network failure never reports success", async ({ page }) => {
    await page.route("**/api/enquiry", (route) => route.abort());
    await page.goto("/contact");
    await fillForm(page);
    await page.getByRole("button", SEND).click();
    await expect(page.locator("form").getByRole("alert")).toContainText("could not reach the server");
  });

  test("preselects the interest passed from a service page", async ({ page }) => {
    await page.goto("/contact?interest=agentic-ai");
    await expect(page.getByLabel("Service interest")).toHaveValue("agentic-ai");
  });

  test("direct contact links are correct", async ({ page }) => {
    await page.goto("/contact");
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: /rayneops\.hq@gmail\.com/ })).toHaveAttribute("href", "mailto:rayneops.hq@gmail.com");
    const whatsapp = main.getByRole("link", { name: /\+234 807 080 4833/ });
    await expect(whatsapp).toHaveAttribute("href", "https://wa.me/2348070804833");
    await expect(whatsapp).toHaveAttribute("rel", "noopener noreferrer");
  });
});

const valid = {
  name: "Ada Example",
  email: "ada@example.com",
  interest: "business-automation",
  description: "We answer every enquiry by hand and lose track of follow-up.",
  consent: true,
  elapsedMs: 20_000,
};

// Each test uses its own address, so the per-IP limiter (shared across this server) is the only shared state.
test.describe.serial("enquiry endpoint on the production build", () => {
  test("returns 503 with the direct email when Brevo is not configured", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: valid, headers: { "x-forwarded-for": "198.51.100.1" } });
    expect(response.status()).toBe(503);
    const body = await response.json();
    expect(body.code).toBe("service_unavailable");
    expect(body.message).toContain("rayneops.hq@gmail.com");
    expect(response.headers()["cache-control"]).toBe("no-store");
  });

  test("discards honeypot submissions without an error", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: { ...valid, website: "http://spam.example" }, headers: { "x-forwarded-for": "198.51.100.2" } });
    expect(response.status()).toBe(202);
  });

  test("discards implausibly fast submissions", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: { ...valid, elapsedMs: 500 }, headers: { "x-forwarded-for": "198.51.100.3" } });
    expect(response.status()).toBe(202);
  });

  test("rejects invalid input with field errors", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: { ...valid, email: "bad" }, headers: { "x-forwarded-for": "198.51.100.4" } });
    expect(response.status()).toBe(400);
    expect((await response.json()).fieldErrors.email).toBeDefined();
  });

  test("rejects cross-origin posts", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: valid, headers: { origin: "https://evil.example", "x-forwarded-for": "198.51.100.5" } });
    expect(response.status()).toBe(403);
  });

  test("rejects the wrong content type", async ({ request }) => {
    const response = await request.post("/api/enquiry", { data: "name=x", headers: { "content-type": "application/x-www-form-urlencoded", "x-forwarded-for": "198.51.100.6" } });
    expect(response.status()).toBe(415);
  });

  test("rejects malformed JSON and oversized bodies", async ({ request }) => {
    const malformed = await request.post("/api/enquiry", { data: "{not json", headers: { "content-type": "application/json", "x-forwarded-for": "198.51.100.7" } });
    expect(malformed.status()).toBe(400);
    const oversized = await request.post("/api/enquiry", { data: { ...valid, description: "x".repeat(20_000) }, headers: { "x-forwarded-for": "198.51.100.8" } });
    expect(oversized.status()).toBe(400);
  });

  test("rate limits a sixth attempt from one connection", async ({ request }) => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) {
      statuses.push((await request.post("/api/enquiry", { data: { ...valid, email: "bad" }, headers: { "x-forwarded-for": "198.51.100.9" } })).status());
    }
    expect(statuses.slice(0, 5)).toEqual([400, 400, 400, 400, 400]);
    expect(statuses[5]).toBe(429);
  });

  test("retired enquiry endpoints no longer exist", async ({ request }) => {
    for (const path of ["/api/contact", "/api/enquiries", "/api/privacy-requests", "/api/email-preferences/unsubscribe"]) {
      expect((await request.post(path, { data: valid })).status(), path).toBe(404);
    }
  });

});
