export const SITE_NAME = "RayneOps AI";
export const POSITIONING = "AI engineering, automation and agentic systems";
export const CORE_MESSAGE = "Intelligent systems. Engineered for business.";
export const SITE_DESCRIPTION =
  "RayneOps AI designs, builds, integrates, deploys and maintains AI assistants, agentic workflows and intelligent business systems, with a person kept in charge of the decisions that matter.";

export const BUSINESS_EMAIL = "rayneops.hq@gmail.com";
export const WHATSAPP_DISPLAY = "+234 807 080 4833";
export const WHATSAPP_E164 = "+2348070804833";
export const WHATSAPP_URL = "https://wa.me/2348070804833";
export const PARENT_SITE_URL = "https://www.rayneops.dev";

export const PRODUCTION_ORIGIN = "https://ai.rayneops.dev";
const CANONICAL_HOSTNAME = "ai.rayneops.dev";
const DEFAULT_SITE_URL = "http://localhost:3000";

type Env = Record<string, string | undefined>;

let warned = false;

function warnOnce(message: string) {
  if (warned) return;
  warned = true;
  console.warn(`[site-url] ${message}`);
}

// Metadata is generated on the server. A production build must use the real origin; misconfiguration
// warns rather than throws, so builds and tests still run.
export function getSiteUrl(env: Env = process.env): URL {
  const configured = env.NEXT_PUBLIC_SITE_URL?.trim() || "";
  let url: URL;
  try {
    url = new URL(configured || DEFAULT_SITE_URL);
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("protocol");
  } catch {
    warnOnce(`NEXT_PUBLIC_SITE_URL is not a valid http(s) URL; falling back to ${DEFAULT_SITE_URL}.`);
    url = new URL(DEFAULT_SITE_URL);
  }
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (env.VERCEL_ENV === "production" && isLocal) {
    warnOnce(`Production deployment is using ${url.origin}. Set NEXT_PUBLIC_SITE_URL=${PRODUCTION_ORIGIN}.`);
  }
  url.pathname = "/";
  url.search = "";
  url.hash = "";
  return url;
}

// The site root is written without a trailing slash, so canonicals and sitemap entries agree.
export function absoluteUrl(path: string, env?: Env): string {
  const url = new URL(path, getSiteUrl(env));
  return path === "/" ? url.origin : url.toString();
}

/** Only a build for the production origin may be indexed. Preview and local builds never are. */
export function isIndexableDeployment(env: Env = process.env): boolean {
  if (env.VERCEL_ENV === "preview" || env.VERCEL_ENV === "development") return false;
  return getSiteUrl(env).hostname === CANONICAL_HOSTNAME;
}
