import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/config/site";
import { PUBLIC_ROUTES } from "@/lib/data/routes";

export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_ROUTES.map((route) => ({
    url: absoluteUrl(route.path),
    lastModified: new Date(route.lastModified),
  }));
}
