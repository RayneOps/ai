import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

import { PAGES, VIEWPORTS } from "./routes";

// Reduced motion keeps scroll-reveal content at full opacity, so axe measures final colours.
test.use({ reducedMotion: "reduce" });

const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} ${viewport.width}px`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const path of PAGES) {
      test(`${path}: no WCAG A/AA violations and no horizontal overflow`, async ({ page }) => {
        await page.goto(path);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow, "horizontal overflow in px").toBeLessThanOrEqual(0);
        const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
        expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });
    }

    test("contact form with errors showing has no violations", async ({ page }) => {
      await page.goto("/contact");
      await page.getByRole("button", { name: "Send enquiry" }).click();
      await expect(page.locator("form").getByRole("alert")).toBeVisible();
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      expect(results.violations.map((v) => v.id)).toEqual([]);
    });
  });
}

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 320, height: 640 } });

  test("no overflow at the smallest common width, and the primary CTA stays visible", async ({ page }) => {
    await page.goto("/");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    await expect(page.getByRole("banner").getByRole("link", { name: "Start a project" })).toBeVisible();
  });

  test("menu opens, traps focus, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/");
    const open = page.getByRole("button", { name: "Open menu" });
    const box = await open.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(40);
    expect(box?.height).toBeGreaterThanOrEqual(40);
    await open.click();
    const dialog = page.getByRole("dialog", { name: "Site menu" });
    await expect(dialog.getByRole("link", { name: "Services" })).toBeVisible();
    await expect(dialog.getByRole("button", { name: "Close menu" })).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(dialog.getByRole("link", { name: "Start a project" })).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(open).toBeFocused();
  });
});

test.describe("keyboard", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("skip link is first and focus rings are visible", async ({ page }) => {
    await page.goto("/");
    await page.keyboard.press("Tab");
    await expect(page.locator(":focus")).toHaveText("Skip to content");
    await page.keyboard.press("Tab"); // logo
    await page.keyboard.press("Tab"); // first primary link
    const link = page.locator(":focus");
    await expect(link).toHaveText("Solutions");
    expect(await link.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  });

  test("buttons show a focus ring", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByRole("banner").getByRole("link", { name: "Start a project" });
    await cta.focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Tab");
    expect(await cta.evaluate((el) => getComputedStyle(el).outlineStyle)).not.toBe("none");
  });

  test("every form control has an associated label", async ({ page }) => {
    await page.goto("/contact");
    const unlabelled = await page.locator("input:not([tabindex='-1']), select, textarea").evaluateAll((els) =>
      els.filter((el) => !document.querySelector(`label[for="${el.id}"]`)).map((el) => el.outerHTML.slice(0, 120)),
    );
    expect(unlabelled).toEqual([]);
  });
});
