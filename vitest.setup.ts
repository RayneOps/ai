import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, vi } from "vitest";

// Guard: no automated test may reach Brevo, Upstash or any other network service.
// Tests that exercise email code inject their own fetch implementation.
beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: unknown) => {
      throw new Error(`Network access is blocked in unit tests (attempted: ${String(input)})`);
    }),
  );
  for (const key of ["BREVO_API_KEY", "BREVO_SENDER_EMAIL", "UPSTASH_REDIS_REST_URL", "UPSTASH_REDIS_REST_TOKEN", "RATE_LIMIT_HMAC_SECRET", "RATE_LIMIT_MEMORY_FALLBACK", "VERCEL_ENV"]) {
    vi.stubEnv(key, "");
  }
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
