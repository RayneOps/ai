import type { MetadataRoute } from "next";

import { absoluteUrl, isIndexableDeployment } from "@/lib/config/site";

// Crawling is allowed only on the production origin, so preview and *.vercel.app copies never compete with it.
export default function robots(): MetadataRoute.Robots {
  if (!isIndexableDeployment()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
