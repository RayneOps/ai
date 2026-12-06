import { describe, expect, it, vi } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { absoluteUrl, getSiteUrl, isIndexableDeployment } from "@/lib/config/site";
import { PUBLIC_ROUTES } from "@/lib/data/routes";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { breadcrumbSchema, organizationSchema, serializeJsonLd, servicesSchema, websiteSchema } from "@/lib/seo/schema";

const ORIGIN = "https://ai.rayneops.dev";

describe("serializeJsonLd", () => {
  it("cannot close the script element or inject markup", () => {
    const out = serializeJsonLd({ name: "</script><script>alert(1)</script>", other: "a & b" });
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).not.toContain("&");
    expect(JSON.parse(out).name).toBe("</script><script>alert(1)</script>");
  });

  it("escapes the JavaScript line separators", () => {
    const out = serializeJsonLd({ text: `a${String.fromCharCode(0x2028)}b${String.fromCharCode(0x2029)}c` });
    expect(out).toContain("\\u2028");
    expect(out).toContain("\\u2029");
  });
});

describe("structured data", () => {
  it("describes one organization with verified contact details and no invented facts", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    const org = organizationSchema();
    expect(org.name).toBe("RayneOps AI");
    expect(org["@id"]).toBe(`${ORIGIN}/#organization`);
    expect(org.email).toBe("rayneops.hq@gmail.com");
    expect(org.contactPoint.telephone).toBe("+2348070804833");
    const serialized = JSON.stringify(org);
    expect(serialized).not.toMatch(/address|aggregateRating|review|foundingDate|legalName|areaServed/);
  });

  it("links services to the organization and declares no offers or area", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    const list = servicesSchema({ listName: "x", serviceType: "y", path: "/ai-automation", services: [{ id: "ai-agents", name: "n", description: "d" }] });
    const service = list.itemListElement[0].item;
    expect(service.provider).toEqual({ "@id": `${ORIGIN}/#organization` });
    expect(service.url).toBe(`${ORIGIN}/ai-automation#ai-agents`);
    expect(JSON.stringify(list)).not.toMatch(/offers|areaServed|price/);
  });

  it("builds absolute breadcrumb URLs", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    const crumbs = breadcrumbSchema([{ label: "Home", href: "/" }, { label: "About", href: "/about" }]);
    expect(crumbs.itemListElement[1]).toMatchObject({ position: 2, item: `${ORIGIN}/about` });
  });
});

describe("indexing protection", () => {
  it.each([
    [{ NEXT_PUBLIC_SITE_URL: ORIGIN }, true],
    [{ NEXT_PUBLIC_SITE_URL: "https://www.rayneops.dev", VERCEL_ENV: "production" }, false],
    [{ NEXT_PUBLIC_SITE_URL: "https://rayneops.dev", VERCEL_ENV: "production" }, false],
    [{ NEXT_PUBLIC_SITE_URL: ORIGIN, VERCEL_ENV: "production" }, true],
    [{ NEXT_PUBLIC_SITE_URL: ORIGIN, VERCEL_ENV: "preview" }, false],
    [{ NEXT_PUBLIC_SITE_URL: ORIGIN, VERCEL_ENV: "development" }, false],
    [{ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }, false],
    [{ NEXT_PUBLIC_SITE_URL: "https://rayneops-web.vercel.app" }, false],
    [{}, false],
  ])("isIndexableDeployment(%j) is %s", (env, expected) => {
    expect(isIndexableDeployment(env)).toBe(expected);
  });

  it("disallows all crawling on a preview build", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(robots()).toEqual({ rules: [{ userAgent: "*", disallow: "/" }] });
  });

  it("allows pages and blocks the API on production, pointing to the sitemap", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    vi.stubEnv("VERCEL_ENV", "production");
    expect(robots()).toEqual({ rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }], sitemap: `${ORIGIN}/sitemap.xml` });
  });

  it("marks pages noindex on a preview build", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    vi.stubEnv("VERCEL_ENV", "preview");
    expect(buildPageMetadata({ title: "t", description: "d", path: "/" }).robots).toEqual({ index: false, follow: false });
  });
});

describe("canonical host", () => {
  it("uses ai.rayneops.dev as the only indexable host", () => {
    const env = { NEXT_PUBLIC_SITE_URL: ORIGIN, VERCEL_ENV: "production" };
    expect(getSiteUrl(env).origin).toBe(ORIGIN);
    expect(absoluteUrl("/about", env)).toBe(`${ORIGIN}/about`);
    expect(isIndexableDeployment(env)).toBe(true);
  });

  it("aligns canonical, Open Graph, sitemap, robots and JSON-LD", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    vi.stubEnv("VERCEL_ENV", "production");
    const page = buildPageMetadata({ title: "t", description: "d", path: "/about" });
    expect(page.alternates?.canonical).toBe(`${ORIGIN}/about`);
    expect(page.openGraph?.url).toBe(`${ORIGIN}/about`);
    expect(sitemap()[0].url).toBe(ORIGIN);
    expect(robots().sitemap).toBe(`${ORIGIN}/sitemap.xml`);
    expect(organizationSchema()).toMatchObject({ "@id": `${ORIGIN}/#organization`, url: ORIGIN, logo: `${ORIGIN}/icon.svg` });
    expect(websiteSchema()).toMatchObject({ url: ORIGIN });
  });

  it("leaves other hosts alone", () => {
    expect(getSiteUrl({ NEXT_PUBLIC_SITE_URL: "http://localhost:3000" }).origin).toBe("http://localhost:3000");
  });
});

describe("metadata and sitemap", () => {
  it("builds an absolute canonical without a trailing slash on the root", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    expect(buildPageMetadata({ title: "t", description: "d", path: "/" }).alternates?.canonical).toBe(ORIGIN);
    expect(buildPageMetadata({ title: "t", description: "d", path: "/about" }).alternates?.canonical).toBe(`${ORIGIN}/about`);
  });

  it("lists exactly the approved pages", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
    expect(PUBLIC_ROUTES.map((route) => route.path)).toEqual([
      "/",
      "/solutions",
      "/solutions/business-operations-assistant",
      "/solutions/hotel-receptionist",
      "/solutions/real-estate-sales-agent",
      "/services",
      "/how-we-work",
      "/about",
      "/contact",
      "/legal",
    ]);
    expect(sitemap().map((entry) => entry.url)).toEqual(PUBLIC_ROUTES.map((route) => (route.path === "/" ? ORIGIN : `${ORIGIN}${route.path}`)));
  });
});
