/**
 * The Upstash path, with the Redis and Ratelimit clients replaced by recording fakes.
 * No network is used (fetch is blocked in vitest.setup.ts) and no real credentials exist here.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  redisOptions: [] as Record<string, unknown>[],
  limiterOptions: [] as Record<string, unknown>[],
  limitCalls: [] as { prefix: string; id: string }[],
  setCalls: [] as { key: string; value: unknown; options: unknown }[],
  delCalls: [] as string[],
  limitImpl: (async () => ({ success: true })) as (id: string) => Promise<{ success: boolean; reason?: string }>,
  setImpl: (async () => "OK") as () => Promise<string | null>,
}));

vi.mock("@upstash/redis", () => ({
  Redis: class {
    constructor(options: Record<string, unknown>) {
      fake.redisOptions.push(options);
    }
    async set(key: string, value: unknown, options: unknown) {
      fake.setCalls.push({ key, value, options });
      return fake.setImpl();
    }
    async del(key: string) {
      fake.delCalls.push(key);
      return 1;
    }
  },
}));

vi.mock("@upstash/ratelimit", () => ({
  Ratelimit: class {
    static slidingWindow(tokens: number, window: string) {
      return { kind: "slidingWindow", tokens, window };
    }
    private readonly prefix: string;
    constructor(options: Record<string, unknown>) {
      fake.limiterOptions.push(options);
      this.prefix = String(options.prefix);
    }
    async limit(id: string) {
      fake.limitCalls.push({ prefix: this.prefix, id });
      return fake.limitImpl(id);
    }
  },
}));

import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_RECORD_MAX_MINUTES, RATE_LIMIT_WINDOW_MINUTES } from "@/lib/config/legal";
import {
  AbuseProtectionUnavailableError,
  inMemoryRecordCount,
  isDuplicateSubmission,
  isRateLimited,
  memoryFallbackAllowed,
  pseudonymize,
  releaseSubmission,
  resetRateLimitState,
} from "@/lib/rate-limit";

const SECRET = "test-secret-not-real-0123456789abcdef";
const TOKEN = "upstash-token-not-real";
const IP = "203.0.113.7";
const MATERIAL = "ada@example.com|lead-qualification|We receive about 200 enquiries a week";

function configureUpstash({ strict = true, secret = SECRET }: { strict?: boolean; secret?: string } = {}) {
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://example-upstash.invalid");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", TOKEN);
  vi.stubEnv("RATE_LIMIT_HMAC_SECRET", secret);
  vi.stubEnv("RATE_LIMIT_MEMORY_FALLBACK", strict ? "deny" : "allow");
}

async function unavailableReason(promise: Promise<unknown>): Promise<string> {
  const error = await promise.then(
    () => null,
    (caught: unknown) => caught,
  );
  expect(error).toBeInstanceOf(AbuseProtectionUnavailableError);
  return (error as AbuseProtectionUnavailableError).reason;
}

beforeEach(() => {
  resetRateLimitState();
  fake.redisOptions.length = 0;
  fake.limiterOptions.length = 0;
  fake.limitCalls.length = 0;
  fake.setCalls.length = 0;
  fake.delCalls.length = 0;
  fake.limitImpl = async () => ({ success: true });
  fake.setImpl = async () => "OK";
});
afterEach(() => resetRateLimitState());

describe("Upstash configuration", () => {
  it("creates the client from server-side variables, without telemetry and with a bounded retry", async () => {
    configureUpstash();
    await isRateLimited(IP, "enquiry");
    expect(fake.redisOptions).toHaveLength(1);
    expect(fake.redisOptions[0]).toMatchObject({ url: "https://example-upstash.invalid", token: TOKEN, enableTelemetry: false });
    expect(fake.redisOptions[0].retry).toMatchObject({ retries: 1 });
  });

  it("uses a sliding window of 5 enquiries and 1 acknowledgement per 10 minutes, with analytics off", async () => {
    configureUpstash();
    await isRateLimited(IP, "enquiry");
    await isRateLimited("ada@example.com", "acknowledgement");
    const [enquiry, ack] = fake.limiterOptions;
    expect(enquiry.limiter).toEqual({ kind: "slidingWindow", tokens: 5, window: `${RATE_LIMIT_WINDOW_MINUTES} m` });
    expect(ack.limiter).toEqual({ kind: "slidingWindow", tokens: 1, window: `${RATE_LIMIT_WINDOW_MINUTES} m` });
    for (const options of fake.limiterOptions) {
      expect(options.analytics).toBe(false);
      expect(options.timeout).toBeGreaterThan(0);
    }
  });

  it("reports a limited identifier", async () => {
    configureUpstash();
    fake.limitImpl = async () => ({ success: false });
    expect(await isRateLimited(IP, "enquiry")).toBe(true);
  });
});

describe("key namespaces", () => {
  it("writes only keys under rayneops:ai:, separate from the GTM site", async () => {
    configureUpstash();
    await isRateLimited(IP, "enquiry");
    await isRateLimited("ada@example.com", "acknowledgement");
    await isDuplicateSubmission(MATERIAL);
    await releaseSubmission(MATERIAL);

    const keys = [
      ...fake.limiterOptions.map((options) => String(options.prefix)),
      ...fake.setCalls.map((call) => call.key),
      ...fake.delCalls,
    ];
    expect(keys.length).toBe(4);
    for (const key of keys) {
      expect(key.startsWith("rayneops:ai:")).toBe(true);
      expect(key).not.toMatch(/gtm|prospect/i);
    }
    expect(fake.limiterOptions.map((options) => options.prefix)).toEqual([
      "rayneops:ai:ratelimit:enquiry",
      "rayneops:ai:ratelimit:acknowledgement",
    ]);
  });
});

describe("pseudonymization", () => {
  it("never sends a raw IP address, email address or enquiry text to Redis", async () => {
    configureUpstash();
    await isRateLimited(IP, "enquiry");
    await isRateLimited("ada@example.com", "acknowledgement");
    await isDuplicateSubmission(MATERIAL);

    const sent = JSON.stringify([fake.limitCalls, fake.setCalls]);
    for (const raw of [IP, "203.0.113", "ada@example.com", "200 enquiries", "lead-qualification"]) {
      expect(sent).not.toContain(raw);
    }
    for (const { id } of fake.limitCalls) expect(id).toMatch(/^[0-9a-f]{64}$/);
    // The stored value is a constant, not the submission.
    expect(fake.setCalls[0].value).toBe(1);
  });

  it("uses keyed, purpose-specific HMACs", () => {
    const strict = false;
    vi.stubEnv("RATE_LIMIT_HMAC_SECRET", SECRET);
    const a = pseudonymize("enquiry", IP, strict);
    expect(pseudonymize("enquiry", IP, strict)).toBe(a);
    expect(pseudonymize("acknowledgement", IP, strict)).not.toBe(a);
    vi.stubEnv("RATE_LIMIT_HMAC_SECRET", `${SECRET}-other`);
    expect(pseudonymize("enquiry", IP, strict)).not.toBe(a);
  });

  it("does not leak the token or the secret in errors", async () => {
    configureUpstash();
    fake.setImpl = async () => {
      throw new Error(`request failed with token ${TOKEN}`);
    };
    const error = await isDuplicateSubmission(MATERIAL).catch((caught: Error) => caught);
    expect(String(error)).not.toContain(TOKEN);
    expect(String(error)).not.toContain(SECRET);
  });
});

describe("duplicate suppression and TTLs", () => {
  it("sets the duplicate key only if absent, expiring after 2 minutes", async () => {
    configureUpstash();
    expect(await isDuplicateSubmission(MATERIAL)).toBe(false);
    expect(fake.setCalls[0].options).toEqual({ nx: true, px: DUPLICATE_WINDOW_MINUTES * 60 * 1000 });

    fake.setImpl = async () => null;
    expect(await isDuplicateSubmission(MATERIAL)).toBe(true);
    expect(fake.setCalls[1].key).toBe(fake.setCalls[0].key);
  });

  it("releases the same key after a failed delivery", async () => {
    configureUpstash();
    await isDuplicateSubmission(MATERIAL);
    await releaseSubmission(MATERIAL);
    expect(fake.delCalls).toEqual([fake.setCalls[0].key]);
  });

  it("states a record lifetime that covers Upstash's sliding-window expiry (twice the window plus 1 s)", () => {
    const slidingWindowExpiryMs = 2 * RATE_LIMIT_WINDOW_MINUTES * 60 * 1000 + 1000;
    expect(RATE_LIMIT_RECORD_MAX_MINUTES * 60 * 1000).toBeGreaterThanOrEqual(slidingWindowExpiryMs);
    expect(RATE_LIMIT_RECORD_MAX_MINUTES).toBe(Math.ceil(slidingWindowExpiryMs / 60_000));
  });
});

describe("strict mode (production)", () => {
  it("refuses when Upstash is not configured", async () => {
    vi.stubEnv("RATE_LIMIT_MEMORY_FALLBACK", "deny");
    vi.stubEnv("RATE_LIMIT_HMAC_SECRET", SECRET);
    expect(await unavailableReason(isRateLimited(IP, "enquiry"))).toBe("not-configured");
    expect(await unavailableReason(isDuplicateSubmission(MATERIAL))).toBe("not-configured");
    expect(inMemoryRecordCount()).toBe(0);
  });

  it("refuses when the HMAC secret is missing or too short", async () => {
    configureUpstash({ secret: "" });
    expect(await unavailableReason(isRateLimited(IP, "enquiry"))).toBe("secret-missing");
    resetRateLimitState();
    configureUpstash({ secret: "short" });
    expect(await unavailableReason(isDuplicateSubmission(MATERIAL))).toBe("secret-missing");
    expect(fake.limitCalls).toHaveLength(0);
    expect(fake.setCalls).toHaveLength(0);
  });

  it("refuses when Redis errors, instead of falling back to memory", async () => {
    configureUpstash();
    fake.limitImpl = async () => {
      throw new Error("ECONNRESET");
    };
    fake.setImpl = async () => {
      throw new Error("ECONNRESET");
    };
    expect(await unavailableReason(isRateLimited(IP, "enquiry"))).toBe("redis-error");
    expect(await unavailableReason(isDuplicateSubmission(MATERIAL))).toBe("redis-error");
    expect(inMemoryRecordCount()).toBe(0);
  });

  it("treats a Ratelimit timeout (which would let the request through) as unavailable", async () => {
    configureUpstash();
    fake.limitImpl = async () => ({ success: true, reason: "timeout" });
    expect(await unavailableReason(isRateLimited(IP, "enquiry"))).toBe("redis-timeout");
  });

  it("release never throws, even when protection is unavailable", async () => {
    vi.stubEnv("RATE_LIMIT_MEMORY_FALLBACK", "deny");
    await expect(releaseSubmission(MATERIAL)).resolves.toBeUndefined();
  });
});

describe("memory-fallback mode (development and tests)", () => {
  it("falls back to memory when Redis errors", async () => {
    configureUpstash({ strict: false });
    fake.limitImpl = async () => {
      throw new Error("ECONNRESET");
    };
    expect(await isRateLimited(IP, "enquiry")).toBe(false);
    expect(inMemoryRecordCount()).toBe(1);
  });

  it.each([
    [{ NODE_ENV: "test" }, true],
    [{ NODE_ENV: "development" }, true],
    [{ NODE_ENV: "production" }, false],
    [{ NODE_ENV: "production", RATE_LIMIT_MEMORY_FALLBACK: "allow" }, true],
    [{ NODE_ENV: "development", RATE_LIMIT_MEMORY_FALLBACK: "deny" }, false],
    [{ NODE_ENV: "production", VERCEL_ENV: "preview" }, false],
    [{ NODE_ENV: "production", VERCEL_ENV: "production", RATE_LIMIT_MEMORY_FALLBACK: "allow" }, false],
  ])("memoryFallbackAllowed(%j) is %s", (env, expected) => {
    expect(memoryFallbackAllowed(env)).toBe(expected);
  });
});
