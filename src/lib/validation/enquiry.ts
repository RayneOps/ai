import { z } from "zod";

import { SERVICE_INTEREST_VALUES } from "@/lib/data/service-interests";

// Pure module: imported by the client form and the server route. No secrets, no server-only code.

export const LIMITS = {
  name: 120,
  organization: 160,
  email: 254,
  phone: 32,
  description: { min: 20, max: 4000 },
  tools: 1000,
  timeline: 120,
} as const;

// Strips control characters (including CR/LF) from single-line fields.
const singleLine = (max: number) =>
  z
    .string()
    .transform((value) => value.replace(/[\u0000-\u001F\u007F]+/g, " ").trim())
    .pipe(z.string().max(max));

const optionalSingleLine = (max: number) => singleLine(max).optional().default("");

export const enquirySchema = z.object({
  name: singleLine(LIMITS.name).pipe(z.string().min(2, "Enter your name.")),
  email: z.string().trim().max(LIMITS.email).pipe(z.email("Enter a valid email address.")),
  organization: optionalSingleLine(LIMITS.organization),
  interest: z.enum(SERVICE_INTEREST_VALUES, { message: "Select the service closest to your need." }),
  description: z
    .string()
    .trim()
    .min(LIMITS.description.min, `Describe the project in at least ${LIMITS.description.min} characters.`)
    .max(LIMITS.description.max, `Keep the description under ${LIMITS.description.max} characters.`),
  tools: z.string().trim().max(LIMITS.tools, `Keep this under ${LIMITS.tools} characters.`).optional().default(""),
  timeline: optionalSingleLine(LIMITS.timeline),
  phone: optionalSingleLine(LIMITS.phone).refine(
    (value) => value === "" || /^\+?[0-9 ()./-]{7,}$/.test(value),
    "Enter a valid WhatsApp or phone number, or leave this blank.",
  ),
  consent: z.literal(true, { message: "Please confirm that you have read the privacy notice." }),
  /** Honeypot. Hidden from people; bots tend to fill it. */
  website: z.string().max(500).optional().default(""),
  /** Milliseconds since the form was rendered, measured in the browser. */
  elapsedMs: z.number().int().nonnegative().max(7 * 24 * 60 * 60 * 1000).optional(),
});

export type EnquiryInput = z.input<typeof enquirySchema>;
export type Enquiry = z.output<typeof enquirySchema>;

export type EnquiryField = "name" | "email" | "organization" | "interest" | "description" | "tools" | "timeline" | "phone" | "consent";

export function fieldErrorsFrom(error: z.ZodError): Partial<Record<EnquiryField, string>> {
  const result: Partial<Record<EnquiryField, string>> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as EnquiryField | undefined;
    if (key && !result[key]) result[key] = issue.message;
  }
  return result;
}
