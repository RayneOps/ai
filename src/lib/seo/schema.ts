import {
  BUSINESS_EMAIL,
  PARENT_SITE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  WHATSAPP_E164,
  absoluteUrl,
  getSiteUrl,
} from "@/lib/config/site";

// Only schema types that describe the content accurately: no ratings, reviews, offers, prices,
// physical address or service-area claims.

const LINE_SEPARATOR = String.fromCharCode(0x2028);
const PARAGRAPH_SEPARATOR = String.fromCharCode(0x2029);

/** Serializes JSON-LD so no value can close the <script> element or inject markup. */
export function serializeJsonLd(data: Record<string, unknown>): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .split(LINE_SEPARATOR)
    .join("\\u2028")
    .split(PARAGRAPH_SEPARATOR)
    .join("\\u2029");
}

function organizationId(): string {
  return `${getSiteUrl().origin}/#organization`;
}

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(),
    name: SITE_NAME,
    url: getSiteUrl().origin,
    description: SITE_DESCRIPTION,
    logo: absoluteUrl("/icon.svg"),
    email: BUSINESS_EMAIL,
    parentOrganization: { "@type": "Organization", name: "RayneOps", url: PARENT_SITE_URL },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer enquiries",
      email: BUSINESS_EMAIL,
      telephone: WHATSAPP_E164,
    },
  };
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: getSiteUrl().origin,
    description: SITE_DESCRIPTION,
    publisher: { "@id": organizationId() },
  };
}

export function breadcrumbSchema(items: { label: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: absoluteUrl(item.href),
    })),
  };
}

export function servicesSchema(input: {
  listName: string;
  serviceType: string;
  path: string;
  services: { id: string; name: string; description: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.listName,
    itemListElement: input.services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "Service",
        name: service.name,
        description: service.description,
        serviceType: input.serviceType,
        url: absoluteUrl(`${input.path}#${service.id}`),
        provider: { "@id": organizationId() },
      },
    })),
  };
}
