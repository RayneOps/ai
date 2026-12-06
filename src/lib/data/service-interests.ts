/** The single service-interest taxonomy, used by the enquiry form, its validation, emails and page links. */
export const SERVICE_INTERESTS = [
  { value: "agentic-ai", label: "Agentic AI development" },
  { value: "business-automation", label: "Business process automation" },
  { value: "ai-integration", label: "AI integration and engineering" },
  { value: "ai-support", label: "AI systems maintenance and support" },
  { value: "solution-walkthrough", label: "A walkthrough of a demonstration solution" },
  { value: "custom-build", label: "A custom build" },
  { value: "not-sure", label: "Not sure yet" },
] as const;

export type ServiceInterest = (typeof SERVICE_INTERESTS)[number]["value"];

export const SERVICE_INTEREST_VALUES = SERVICE_INTERESTS.map((item) => item.value) as [ServiceInterest, ...ServiceInterest[]];

export function serviceInterestLabel(value: ServiceInterest): string {
  return SERVICE_INTERESTS.find((item) => item.value === value)?.label ?? value;
}

export function isServiceInterest(value: string | null | undefined): value is ServiceInterest {
  return !!value && (SERVICE_INTEREST_VALUES as readonly string[]).includes(value);
}

export function contactHref(interest?: ServiceInterest): string {
  return interest ? `/contact?interest=${interest}` : "/contact";
}
