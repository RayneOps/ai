import type { Metadata } from "next";

import { SITE_NAME, absoluteUrl, isIndexableDeployment } from "@/lib/config/site";

interface PageMetadataInput {
  title: string;
  description: string;
  path: string;
  /** Use the title exactly as written, without the "| RayneOps" suffix. */
  absoluteTitle?: boolean;
}

// Canonical URLs are always absolute, built from NEXT_PUBLIC_SITE_URL and the route path.
export function buildPageMetadata({ title, description, path, absoluteTitle = false }: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const image = { url: absoluteUrl("/opengraph-image"), width: 1200, height: 630, alt: `${SITE_NAME}: ${title}` };
  const socialTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;
  const verification = process.env.GOOGLE_SITE_VERIFICATION?.trim();

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url },
    robots: isIndexableDeployment() ? { index: true, follow: true } : { index: false, follow: false },
    openGraph: { type: "website", url, siteName: SITE_NAME, title: socialTitle, description, locale: "en_US", images: [image] },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [image.url] },
    ...(verification ? { verification: { google: verification } } : {}),
  };
}
