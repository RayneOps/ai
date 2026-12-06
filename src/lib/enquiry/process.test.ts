import { describe, expect, it, vi } from "vitest";

import { BREVO_ENDPOINT } from "@/lib/email/transactional";
import { FALLBACK_MESSAGE, processEnquiry, type EnquiryDeps } from "@/lib/enquiry/process";
import { validEnquiry } from "@/test/fixtures";

const ENV = {
  BREVO_API_KEY: "test-key-not-real",
  BREVO_SENDER_EMAIL: "sender@rayneops.test",
  BREVO_SENDER_NAME: "RayneOps",
  ENQUIRY_RECIPIENT: "inbox@rayneops.test",
};

type Call = { url: string; body: Record<string, unknown>; headers: Record<string, string> };

/** A mocked Brevo. `responses` are returned in order; a value of "throw" simulates a network error. */
function mockBrevo(responses: (number | "throw")[]) {
  const calls: Call[] = [];
  const fetchImpl = vi.fn(async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), body: JSON.parse(String(init?.body)), headers: init?.headers as Record<string, string> });
    const next = responses.shift() ?? 201;
    if (next === "throw") throw new Error("network down");
    return new Response(JSON.stringify({ messageId: "x" }), { status: next });
  }) as unknown as typeof fetch;
  return { fetchImpl, calls };
}

function deps(overrides: Partial<EnquiryDeps> = {}): EnquiryDeps {
  return {
    env: ENV,
    now: () => new Date("2026-11-06T10:00:00.000Z"),
    isDuplicate: async () => false,
    releaseDuplicate: async () => undefined,
    isAckLimited: async () => false,
    log: () => undefined,
    ...overrides,
  };
}

describe("processEnquiry", () => {
  it("sends the notification then the acknowledgement, and reports success", async () => {
    const brevo = mockBrevo([201, 201]);
    const outcome = await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl }));

    expect(outcome.status).toBe(201);
    expect(outcome.body).toMatchObject({ ok: true, acknowledgementSent: true });
    expect(brevo.calls).toHaveLength(2);

    const [notification, ack] = brevo.calls;
    expect(notification.url).toBe(BREVO_ENDPOINT);
    expect(notification.headers["api-key"]).toBe("test-key-not-real");
    expect(notification.body).toMatchObject({
      sender: { email: "sender@rayneops.test", name: "RayneOps" },
      to: [{ email: "inbox@rayneops.test" }],
      replyTo: { email: "ada@example.com", name: "Ada Example" },
      subject: "[RayneOps] New enquiry: Business process automation — Example Lettings Ltd",
      tags: ["RAYNEOPS_SITE", "enquiry-notification"],
    });
    expect(ack.body).toMatchObject({
      to: [{ email: "ada@example.com" }],
      replyTo: { email: "inbox@rayneops.test" },
      subject: "We received your RayneOps enquiry",
      tags: ["RAYNEOPS_SITE", "enquiry-acknowledgement"],
    });
    expect((ack.body.to as Record<string, unknown>[])[0]).not.toHaveProperty("name");
  });

  it("puts no form-supplied free text in the acknowledgement's headers or body", async () => {
    const brevo = mockBrevo([201, 201]);
    const hostile = { ...validEnquiry, name: "Claim your prize at evil.example", organization: "Visit evil.example now" };
    await processEnquiry(hostile, deps({ fetchImpl: brevo.fetchImpl }));
    const ack = JSON.stringify(brevo.calls[1].body);
    expect(ack).not.toContain("evil.example");
    expect(ack).not.toContain("200 enquiries");
  });

  it("returns 503 and sends nothing when the duplicate check is unavailable", async () => {
    const brevo = mockBrevo([]);
    const log = vi.fn();
    const outcome = await processEnquiry(
      validEnquiry,
      deps({ fetchImpl: brevo.fetchImpl, log, isDuplicate: async () => Promise.reject(new Error("redis down")) }),
    );
    expect(outcome.status).toBe(503);
    expect(outcome.body).toMatchObject({ ok: false, code: "service_unavailable", message: FALLBACK_MESSAGE });
    expect(brevo.calls).toHaveLength(0);
    expect(log).toHaveBeenCalledWith("unavailable:abuse-protection");
  });

  it("only ever calls the transactional email endpoint (never Brevo contacts or lists)", async () => {
    const brevo = mockBrevo([201, 201]);
    await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl }));
    for (const call of brevo.calls) {
      expect(call.url).toBe("https://api.brevo.com/v3/smtp/email");
      expect(call.url).not.toMatch(/contacts|lists/);
    }
  });

  it.each([[500], ["throw" as const]])("keeps success when only the acknowledgement fails (%s)", async (failure) => {
    const brevo = mockBrevo([201, failure]);
    const outcome = await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl }));
    expect(outcome.status).toBe(201);
    expect(outcome.body).toMatchObject({ ok: true, acknowledgementSent: false });
  });

  it("keeps success when the acknowledgement limiter itself throws", async () => {
    const brevo = mockBrevo([201]);
    const outcome = await processEnquiry(
      validEnquiry,
      deps({ fetchImpl: brevo.fetchImpl, isAckLimited: async () => Promise.reject(new Error("redis down")) }),
    );
    expect(outcome.status).toBe(201);
    expect(brevo.calls).toHaveLength(1);
  });

  it("skips the acknowledgement when the recipient is rate limited, still reporting success", async () => {
    const brevo = mockBrevo([201]);
    const outcome = await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl, isAckLimited: async () => true }));
    expect(outcome.status).toBe(201);
    expect(brevo.calls).toHaveLength(1);
  });

  it.each([[500], [401], ["throw" as const]])("reports failure and sends no acknowledgement when the notification fails (%s)", async (failure) => {
    const brevo = mockBrevo([failure]);
    const release = vi.fn(async () => undefined);
    const outcome = await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl, releaseDuplicate: release }));
    expect(outcome.status).toBe(502);
    expect(outcome.body).toMatchObject({ ok: false, code: "delivery_failed", message: FALLBACK_MESSAGE });
    expect(brevo.calls).toHaveLength(1);
    expect(release).toHaveBeenCalledOnce();
  });

  it("returns 503 without calling Brevo when email is not configured", async () => {
    const brevo = mockBrevo([]);
    const outcome = await processEnquiry(validEnquiry, deps({ env: {}, fetchImpl: brevo.fetchImpl }));
    expect(outcome.status).toBe(503);
    expect(brevo.calls).toHaveLength(0);
  });

  it("returns field errors for invalid input without calling Brevo", async () => {
    const brevo = mockBrevo([]);
    const outcome = await processEnquiry({ ...validEnquiry, email: "nope" }, deps({ fetchImpl: brevo.fetchImpl }));
    expect(outcome.status).toBe(400);
    if (outcome.status === 400) expect(outcome.body.fieldErrors.email).toBeDefined();
    expect(brevo.calls).toHaveLength(0);
  });

  it.each([
    ["honeypot filled", { website: "http://spam.example" }],
    ["submitted implausibly fast", { elapsedMs: 800 }],
  ])("silently discards bot submissions (%s)", async (_label, override) => {
    const brevo = mockBrevo([]);
    const outcome = await processEnquiry({ ...validEnquiry, ...override }, deps({ fetchImpl: brevo.fetchImpl }));
    expect(outcome.status).toBe(202);
    expect(brevo.calls).toHaveLength(0);
  });

  it("rejects a duplicate submission", async () => {
    const brevo = mockBrevo([]);
    const outcome = await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl, isDuplicate: async () => true }));
    expect(outcome.status).toBe(409);
    expect(brevo.calls).toHaveLength(0);
  });

  it("never logs submitted content", async () => {
    const brevo = mockBrevo([201, 201]);
    const log = vi.fn();
    await processEnquiry(validEnquiry, deps({ fetchImpl: brevo.fetchImpl, log }));
    const logged = log.mock.calls.flat().join(" ");
    expect(logged).not.toContain("ada@example.com");
    expect(logged).not.toContain("Example Lettings");
    expect(logged).not.toContain("200 enquiries");
  });
});
