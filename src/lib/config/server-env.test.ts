import { describe, expect, it } from "vitest";

import { enquiryRecipient } from "./server-env";

function env(values: Record<string, string>) {
  return values as unknown as NodeJS.ProcessEnv;
}

describe("enquiryRecipient", () => {
  it("defaults to the RayneOps headquarters inbox", () => {
    expect(enquiryRecipient(env({}))).toBe("rayneops.hq@gmail.com");
  });

  it("uses ENQUIRY_RECIPIENT when set", () => {
    expect(enquiryRecipient(env({ ENQUIRY_RECIPIENT: "team@example.com" }))).toBe("team@example.com");
  });

  it("ignores the retired and unused recipient variables", () => {
    expect(
      enquiryRecipient(env({ BUSINESS_INQUIRY_EMAIL: "old@example.com", CONTACT_RECIPIENT_EMAIL: "unused@example.com" })),
    ).toBe("rayneops.hq@gmail.com");
  });
});
