export interface NavLink {
  label: string;
  href: string;
}

export const PRIMARY_CTA = { label: "Start a project", href: "/contact" } as const;

export const primaryNav: NavLink[] = [
  { label: "Solutions", href: "/solutions" },
  { label: "Services", href: "/services" },
  { label: "How We Work", href: "/how-we-work" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const footerNav: { heading: string; links: NavLink[] }[] = [
  {
    heading: "Solutions",
    links: [
      { label: "Business Operations Assistant", href: "/solutions/business-operations-assistant" },
      { label: "Hotel Receptionist", href: "/solutions/hotel-receptionist" },
      { label: "Real Estate Sales Agent", href: "/solutions/real-estate-sales-agent" },
    ],
  },
  {
    heading: "Services",
    links: [
      { label: "Agentic AI development", href: "/services#agentic-ai" },
      { label: "Business process automation", href: "/services#business-automation" },
      { label: "AI integration and engineering", href: "/services#ai-integration" },
      { label: "Maintenance and support", href: "/services#ai-support" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "How We Work", href: "/how-we-work" },
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "RayneOps main site", href: "https://www.rayneops.dev" },
    ],
  },
  {
    heading: "Legal",
    links: [
      { label: "Privacy", href: "/legal#privacy" },
      { label: "Terms", href: "/legal#terms" },
      { label: "Cookies", href: "/legal#cookies" },
      { label: "Data requests", href: "/legal#data-requests" },
    ],
  },
];
