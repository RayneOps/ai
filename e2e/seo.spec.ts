import { expect, test } from "@playwright/test";

import { ORIGIN, PAGES } from "./routes";

test.describe("metadata and structure", () => {
  const titles = new Map<string, string>();

  for (const path of PAGES) {
    test(`metadata ${path}`, async ({ page, request }) => {
      await page.goto(path);

      await expect(page.locator("h1")).toHaveCount(1);
      const levels = await page.locator("main h1, main h2, main h3, main h4").evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
      for (let i = 1; i < levels.length; i += 1) expect(levels[i] - levels[i - 1], `heading jump at ${i}: ${levels.join(",")}`).toBeLessThanOrEqual(1);

      const title = await page.title();
      expect(title).toContain("RayneOps");
      expect(title.length).toBeGreaterThan(15);
      expect(title.length).toBeLessThanOrEqual(70);
      titles.set(path, title);

      const description = await page.locator('meta[name="description"]').getAttribute("content");
      expect(description?.length ?? 0).toBeGreaterThan(70);
      expect(description?.length ?? 0).toBeLessThanOrEqual(230);

      const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
      expect(canonical).toBe(path === "/" ? ORIGIN : `${ORIGIN}${path}`);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /index, follow/);

      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute("content", canonical!);
      await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");

      const ogImage = await page.locator('meta[property="og:image"]').first().getAttribute("content");
      expect(ogImage?.startsWith(ORIGIN)).toBe(true);
      const image = await request.get(ogImage!.replace(ORIGIN, ""));
      expect(image.status()).toBe(200);
      expect(image.headers()["content-type"]).toContain("image/png");
    });

    test(`structured data ${path}`, async ({ page }) => {
      await page.goto(path);
      const raw = await page.locator('script[type="application/ld+json"]').allTextContents();
      const blocks = raw.map((block) => JSON.parse(block) as Record<string, unknown>);
      for (const block of blocks) expect(block["@context"]).toBe("https://schema.org");
      const types = blocks.map((block) => block["@type"]);
      expect(types).toContain("Organization");
      expect(types).toContain("WebSite");
      if (path !== "/") expect(types).toContain("BreadcrumbList");
      if (path === "/services" || path === "/solutions") {
        const list = blocks.find((block) => block["@type"] === "ItemList") as { itemListElement: { item: Record<string, string> }[] };
        expect(list.itemListElement.length).toBeGreaterThanOrEqual(3);
        for (const { item } of list.itemListElement) {
          expect(item["@type"]).toBe("Service");
          expect(item.url.startsWith(`${ORIGIN}${path}#`)).toBe(true);
          await expect(page.locator(`[id="${item.url.split("#")[1]}"]`)).toHaveCount(1);
        }
      }
      expect(raw.join(" ")).not.toMatch(/aggregateRating|"review"|FAQPage|PostalAddress|areaServed/);
    });
  }

  test("titles are unique", async ({ page }) => {
    const seen: string[] = [];
    for (const path of PAGES) {
      await page.goto(path);
      seen.push(await page.title());
    }
    expect(new Set(seen).size).toBe(PAGES.length);
  });
});

test("no page emits the retired apex origin in metadata or structured data", async ({ page }) => {
  for (const path of PAGES) {
    await page.goto(path);
    expect(await page.content(), path).not.toMatch(/https:\/\/rayneops\.dev/);
  }
});

test.describe("homepage workflow diagrams", () => {
  test("both examples number 01 to 06 and follow the same six-step structure", async ({ page }) => {
    await page.goto("/");
    const figures = page.locator('section[aria-labelledby="examples-heading"] figure');
    await expect(figures).toHaveCount(2);
    for (let i = 0; i < 2; i += 1) {
      const items = figures.nth(i).locator("ol > li");
      await expect(items.locator("> span.rounded-full")).toHaveText(["01", "02", "03", "04", "05", "06"]);
      await expect(items.locator("svg")).toHaveCount(0);
      const kinds = (await items.locator("span.uppercase").allTextContents()).map((text) => text.replace(/^Step \d, /, "").trim());
      expect(kinds.map((kind) => kind.toUpperCase())).toEqual(["TRIGGER", "AUTOMATED", "AI-ASSISTED", "AI-ASSISTED", "HUMAN CHECKPOINT", "OUTCOME"]);
    }
  });

  test("the hero diagram describes the same six steps to assistive technology", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const description = await page.locator("#hero-diagram-desc").textContent();
    expect(description).toMatch(/Step 1, Trigger.*Step 2, Automated.*Step 3, AI-assisted.*Step 4, AI-assisted.*Step 5, Human checkpoint.*Step 6, Outcome/);
  });
});

test("approved copy is in place", async ({ page }) => {
  await page.goto("/");
  const text = (await page.locator("main").textContent()) ?? "";
  expect(text).toContain("Every system we design follows");
  expect(text).toContain("Each engagement is scoped after discovery");
  expect(text).not.toMatch(/Every system we build|We usually recommend/);
});

test("sitemap lists exactly the approved pages under the production origin", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const path of PAGES) expect(xml).toContain(`<loc>${path === "/" ? ORIGIN : `${ORIGIN}${path}`}</loc>`);
  expect(xml.match(/<loc>/g)).toHaveLength(PAGES.length);
  expect(xml).not.toMatch(/insights|products|aeryn|company/i);
});

test("robots allows pages, blocks the API, and points to the sitemap", async ({ request }) => {
  const text = await (await request.get("/robots.txt")).text();
  expect(text).toContain("Allow: /");
  expect(text).toContain("Disallow: /api/");
  expect(text).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
});

test("security headers are set", async ({ request }) => {
  const headers = (await request.get("/")).headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["content-security-policy"]).not.toContain("unsafe-eval");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["strict-transport-security"]).toContain("max-age=63072000");
  expect(headers["x-powered-by"]).toBeUndefined();
});

test("the page works under its own content security policy", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/content security policy/i.test(message.text())) violations.push(message.text());
  });
  for (const path of PAGES) await page.goto(path);
  expect(violations).toEqual([]);
});
