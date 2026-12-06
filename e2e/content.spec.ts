import { expect, test } from "@playwright/test";

import { PAGES } from "./routes";

const DISCONTINUED = /openorbit|forgemind|aeryn|venturepilot|raynechat|operyn|orvia|novracademy|venture studio|portfolio/i;
const BANNED =
  /subject to confirmation|coming soon|unlock your potential|revolutioni[sz]e your business|cutting-edge|seamless innovation|transform your digital journey|empowering businesses/i;

test.describe("rendered content", () => {
  for (const path of PAGES) {
    test(`${path} contains no discontinued content`, async ({ page }) => {
      await page.goto(path);
      const html = await page.content();
      expect(html).not.toMatch(DISCONTINUED);
      expect(html).not.toMatch(BANNED);
      expect(html).not.toMatch(/newsletter|insights|unsubscri|mailing list|subscriber/i);
      await expect(page.locator('a[href*="insights"], a[href*="/products"], a[href*="/aeryn"]')).toHaveCount(0);
      await expect(page.locator('input[name="newsletter"], form[action*="newsletter"]')).toHaveCount(0);
    });

    test(`${path} makes no unsupported claims`, async ({ page }) => {
      await page.goto(path);
      const text = (await page.locator("main").textContent()) ?? "";
      expect(text).not.toMatch(/testimonial from|trusted by|\d+\+ (clients|customers)|case study:|guaranteed (leads|revenue|results)/i);
      expect(text).not.toMatch(/incorporated in|CAC-registered|registered company/i);
    });
  }
});

test.describe("broken links", () => {
  test("every internal link and in-page anchor resolves", async ({ page, request }) => {
    const checked = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const hrefs = await page.locator("a[href]").evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
      for (const href of hrefs) {
        if (!href || /^(https?:|mailto:|tel:)/.test(href)) continue;
        const url = new URL(href, `http://localhost${path}`);
        if (!checked.has(url.pathname)) {
          checked.add(url.pathname);
          const response = await request.get(url.pathname, { maxRedirects: 0 });
          expect(response.status(), `${href} on ${path}`).toBe(200);
        }
        if (url.hash) {
          const target = await request.get(url.pathname);
          expect(await target.text(), `${href} on ${path}`).toContain(`id="${url.hash.slice(1)}"`);
        }
      }
    }
    expect(checked.size).toBeGreaterThanOrEqual(PAGES.length);
  });

  test("every external link is on the approved list", async ({ page }) => {
    const external = new Set<string>();
    for (const path of PAGES) {
      await page.goto(path);
      const hrefs = await page.locator('a[href^="http"]').evaluateAll((els) => els.map((el) => el.getAttribute("href") ?? ""));
      hrefs.forEach((href) => external.add(href));
    }
    expect([...external].sort()).toEqual(["https://wa.me/2348070804833", "https://www.rayneops.dev"]);
  });
});

test.describe("page requirements", () => {
  test("navigation has the approved items", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const labels = await page.getByRole("navigation", { name: "Primary" }).getByRole("link").allTextContents();
    expect(labels).toEqual(["Solutions", "Services", "How We Work", "About", "Contact"]);
  });

  test("the homepage carries the approved headline and each required section", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Intelligent systems. Engineered for business.");
    for (const id of ["solutions-heading", "services-heading", "examples-heading", "problems-heading", "process-heading", "audience-heading", "safeguards-heading", "faq-heading", "cta-heading"]) {
      await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
    }
  });

  test("the services page explains each of the four service lines in full", async ({ page }) => {
    await page.goto("/services");
    for (const id of ["agentic-ai", "business-automation", "ai-integration", "ai-support"]) {
      const section = page.locator(`section[id="${id}"]`);
      await expect(section.getByText("The business problem")).toBeVisible();
      await expect(section.getByText("What we build")).toBeVisible();
      await expect(section.getByText("What you receive")).toBeVisible();
      await expect(section.getByRole("list", { name: /steps/ })).toBeVisible();
      await expect(section.getByText("Where human oversight applies")).toBeVisible();
    }
  });

  test("every solution page states that it is a demonstration, not a subscription", async ({ page }) => {
    for (const slug of ["business-operations-assistant", "hotel-receptionist", "real-estate-sales-agent"]) {
      await page.goto(`/solutions/${slug}`);
      await expect(page.locator("main")).toContainText("Demonstration solution");
      await expect(page.locator("main")).toContainText("not a finished product you subscribe to");
      await expect(page.locator("h1")).toHaveCount(1);
    }
  });

  test("an unknown solution is a 404", async ({ request }) => {
    const response = await request.get("/solutions/not-a-solution");
    expect(response.status()).toBe(404);
  });

  test("the words Company 2 never appear", async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path);
      expect(await page.content(), path).not.toMatch(/company\s*(2|two)/i);
    }
  });
});
