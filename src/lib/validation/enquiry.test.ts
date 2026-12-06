import { describe, expect, it } from "vitest";

import { SERVICE_INTERESTS } from "@/lib/data/service-interests";
import { enquirySchema } from "@/lib/validation/enquiry";
import { validEnquiry } from "@/test/fixtures";

describe("enquirySchema", () => {
  it("accepts a complete enquiry", () => {
    expect(enquirySchema.safeParse(validEnquiry).success).toBe(true);
  });

  it("accepts an enquiry without the optional fields", () => {
    const { name, email, interest, description, consent } = validEnquiry;
    expect(enquirySchema.safeParse({ name, email, interest, description, consent }).success).toBe(true);
  });

  it.each(["name", "email", "interest", "description", "consent"])("requires %s", (field) => {
    const input: Record<string, unknown> = { ...validEnquiry };
    delete input[field];
    expect(enquirySchema.safeParse(input).success).toBe(false);
  });

  it("requires the privacy acknowledgement to be true", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, consent: false }).success).toBe(false);
  });

  it("accepts every interest in the taxonomy and rejects anything else", () => {
    for (const { value } of SERVICE_INTERESTS) expect(enquirySchema.safeParse({ ...validEnquiry, interest: value }).success).toBe(true);
    expect(enquirySchema.safeParse({ ...validEnquiry, interest: "something-else" }).success).toBe(false);
  });

  it("has no budget field and drops one if sent", () => {
    expect(Object.keys(enquirySchema.shape)).not.toContain("budget");
    const parsed = enquirySchema.parse({ ...validEnquiry, budget: "over-50k" });
    expect(parsed).not.toHaveProperty("budget");
  });

  it("has no marketing opt-in field", () => {
    expect(Object.keys(enquirySchema.shape).join(" ")).not.toMatch(/newsletter|marketing|subscribe/i);
  });

  it("strips line breaks from single-line fields, preventing header injection", () => {
    const parsed = enquirySchema.parse({ ...validEnquiry, name: "Ada\r\nBcc: victim@example.com" });
    expect(parsed.name).not.toMatch(/[\r\n]/);
  });

  it("validates WhatsApp or phone numbers when given", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, phone: "+234 800 000 0000" }).success).toBe(true);
    expect(enquirySchema.safeParse({ ...validEnquiry, phone: "call me" }).success).toBe(false);
  });

  it("enforces description length", () => {
    expect(enquirySchema.safeParse({ ...validEnquiry, description: "too short" }).success).toBe(false);
    expect(enquirySchema.safeParse({ ...validEnquiry, description: "x".repeat(4001) }).success).toBe(false);
  });
});
