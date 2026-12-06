import { BUSINESS_EMAIL } from "@/lib/config/site";

type Env = Record<string, string | undefined>;

/** Enquiries go to the published business inbox unless ENQUIRY_RECIPIENT overrides it. */
export function enquiryRecipient(env: Env = process.env): string {
  return env.ENQUIRY_RECIPIENT?.trim() || BUSINESS_EMAIL;
}
