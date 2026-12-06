import { beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "@/app/api/enquiry/route";
import { resetRateLimitState } from "@/lib/rate-limit";
import { validEnquiry } from "@/test/fixtures";

// Brevo credentials are blanked in vitest.setup.ts and fetch is blocked, so no real email can be sent here.

function request(body: string, headers: Record<string, string> = {}, ip = "10.0.0.1") {
  return new Request("http://localhost/api/enquiry", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip, ...headers },
    body,
  });
}

/** Configures Brevo with fake credentials and records every outbound request instead of sending it. */
function fakeBrevo() {
  vi.stubEnv("BREVO_API_KEY", "test-key-not-real");
  vi.stubEnv("BREVO_SENDER_EMAIL", "sender@rayneops.test");
  const fetchMock = vi.fn(async () => new Response("{}", { status: 201 }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => resetRateLimitState());

describe("POST /api/enquiry", () => {
  it("returns 503 with the direct-email fallback when Brevo is not configured", async () => {
    const response = await POST(request(JSON.stringify(validEnquiry)));
    expect(response.status).toBe(503);
    const body = await response.json();
    expect(body.code).toBe("service_unavailable");
    expect(body.message).toContain("rayneops.hq@gmail.com");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("rejects non-JSON content types", async () => {
    const response = await POST(request("name=x", { "content-type": "application/x-www-form-urlencoded" }));
    expect(response.status).toBe(415);
  });

  it("rejects cross-origin browser requests without sending email", async () => {
    const fetchMock = fakeBrevo();
    const crossOrigin = await POST(request(JSON.stringify(validEnquiry), { origin: "https://evil.example", host: "rayneops.dev" }));
    expect(crossOrigin.status).toBe(403);
    const crossSite = await POST(request(JSON.stringify(validEnquiry), { "sec-fetch-site": "cross-site" }, "10.0.0.5"));
    expect(crossSite.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("accepts a same-origin request", async () => {
    const fetchMock = fakeBrevo();
    const response = await POST(
      request(JSON.stringify(validEnquiry), { origin: "https://rayneops.dev", host: "rayneops.dev" }, "10.0.0.6"),
    );
    expect(response.status).toBe(201);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("rejects malformed JSON and oversized bodies", async () => {
    expect((await POST(request("{not json", {}, "10.0.0.2"))).status).toBe(400);
    expect((await POST(request(JSON.stringify({ ...validEnquiry, description: "x".repeat(20_000) }), {}, "10.0.0.3"))).status).toBe(400);
  });

  it("returns field errors for invalid input", async () => {
    const response = await POST(request(JSON.stringify({ ...validEnquiry, email: "bad" }), {}, "10.0.0.4"));
    expect(response.status).toBe(400);
    expect((await response.json()).fieldErrors.email).toBeDefined();
  });

  it("rate limits repeated requests from one address", async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 6; i += 1) statuses.push((await POST(request("{}", {}, "10.9.9.9"))).status);
    expect(statuses.slice(0, 5).every((status) => status === 400)).toBe(true);
    expect(statuses[5]).toBe(429);
  });

  it("sends no email for a valid enquiry rejected by the rate limit", async () => {
    const fetchMock = fakeBrevo();
    for (let i = 0; i < 5; i += 1) await POST(request("{}", {}, "10.8.8.8"));
    const response = await POST(request(JSON.stringify(validEnquiry), {}, "10.8.8.8"));
    expect(response.status).toBe(429);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("suppresses an identical resubmission and sends one acknowledgement per recipient per window", async () => {
    const fetchMock = fakeBrevo();
    expect((await POST(request(JSON.stringify(validEnquiry), {}, "10.7.7.1"))).status).toBe(201);
    expect((await POST(request(JSON.stringify(validEnquiry), {}, "10.7.7.2"))).status).toBe(409);
    const followUp = await POST(request(JSON.stringify({ ...validEnquiry, description: `${validEnquiry.description} Follow-up.` }), {}, "10.7.7.3"));
    expect(followUp.status).toBe(201);
    expect((await followUp.json()).acknowledgementSent).toBe(false);
    // Two notifications and a single acknowledgement.
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  describe("in production without distributed abuse protection", () => {
    beforeEach(() => {
      vi.stubEnv("NODE_ENV", "production");
    });

    it("returns 503 with the direct email and sends nothing when Upstash is not configured", async () => {
      const fetchMock = fakeBrevo();
      const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
      const response = await POST(request(JSON.stringify(validEnquiry), {}, "10.6.6.6"));
      expect(response.status).toBe(503);
      const body = await response.json();
      expect(body).toMatchObject({ ok: false, code: "service_unavailable" });
      expect(body.message).toContain("rayneops.hq@gmail.com");
      expect(response.headers.get("retry-after")).toBe("300");
      expect(fetchMock).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledWith("[enquiry] unavailable:abuse-protection:not-configured");
      expect(JSON.stringify(error.mock.calls)).not.toContain("10.6.6.6");
      error.mockRestore();
    });

    it("cannot be switched to the memory fallback on Vercel Production", async () => {
      const fetchMock = fakeBrevo();
      const error = vi.spyOn(console, "error").mockImplementation(() => undefined);
      vi.stubEnv("VERCEL_ENV", "production");
      vi.stubEnv("RATE_LIMIT_MEMORY_FALLBACK", "allow");
      const response = await POST(request(JSON.stringify(validEnquiry), {}, "10.6.6.7"));
      expect(response.status).toBe(503);
      expect(fetchMock).not.toHaveBeenCalled();
      error.mockRestore();
    });
  });
});
