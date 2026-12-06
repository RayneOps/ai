import { describe, expect, it } from "vitest";

import { enquiryAcknowledgementEmail, enquiryNotificationEmail, escapeHtml, subjectSafe } from "@/lib/email/enquiry-templates";
import { enquirySchema } from "@/lib/validation/enquiry";
import { validEnquiry } from "@/test/fixtures";

const enquiry = enquirySchema.parse(validEnquiry);
const NOW = new Date("2026-11-08T10:00:00.000Z");

describe("enquiry emails", () => {
  it("escapes HTML in user-supplied values", () => {
    const hostile = enquirySchema.parse({ ...validEnquiry, description: `<script>alert("x")</script> and more text to pass the minimum` });
    const { html } = enquiryNotificationEmail(hostile, NOW);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(escapeHtml(`a'b"c`)).toBe("a&#39;b&quot;c");
  });

  it("keeps subjects free of control characters and bounded", () => {
    expect(subjectSafe("a\r\nb")).toBe("a b");
    expect(subjectSafe("x".repeat(200)).length).toBeLessThanOrEqual(80);
  });

  it("includes the new form fields in the notification and no budget", () => {
    const withExtras = enquirySchema.parse({ ...validEnquiry, timeline: "Within a month", phone: "+234 800 000 0000" });
    const { text } = enquiryNotificationEmail(withExtras, NOW);
    expect(text).toContain("Service interest: Business process automation");
    expect(text).toContain("Timeline: Within a month");
    expect(text).toContain("WhatsApp or phone: +234 800 000 0000");
    expect(text).toContain("Shared inbox, a CRM");
    expect(text).not.toMatch(/budget/i);
  });

  it("falls back to the name when no organization is given", () => {
    const noOrg = enquirySchema.parse({ ...validEnquiry, organization: "" });
    expect(enquiryNotificationEmail(noOrg, NOW).subject).toContain("Ada Example");
  });

  it("does not echo form text in the acknowledgement", () => {
    const { html, text } = enquiryAcknowledgementEmail(enquiry);
    for (const body of [html, text]) {
      expect(body).not.toContain("200 enquiries");
      expect(body).not.toContain("Example Lettings");
      expect(body).not.toContain("Ada");
    }
  });

  it("uses only the consolidated identity", () => {
    const all = JSON.stringify([enquiryNotificationEmail(enquiry, NOW), enquiryAcknowledgementEmail(enquiry)]);
    expect(all).toContain("ai.rayneops.dev");
    expect(all).not.toMatch(/RayneOps (Solutions|GTM)|solutions\.rayneops|gtm\.rayneops|Company 2/);
  });
});
