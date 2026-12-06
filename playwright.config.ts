import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT) || 3200;

// The E2E server is built with the production origin so canonical and Open Graph URLs can be verified.
// Brevo and Upstash credentials are forced empty: automated tests can never send a real email or touch a
// real Redis. `next start` runs with NODE_ENV=production, which defaults to strict abuse protection, so the
// in-memory fallback is allowed explicitly here (it is never allowed on Vercel Production).
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: "list",
  timeout: 90_000,
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "on-first-retry",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: {
    // E2E_SKIP_BUILD=1 reuses an existing build, which must have been made with NEXT_PUBLIC_SITE_URL=https://ai.rayneops.dev.
    command: process.env.E2E_SKIP_BUILD ? `npx next start -p ${PORT}` : `npx next build && npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 600_000,
    env: {
      NEXT_PUBLIC_SITE_URL: "https://ai.rayneops.dev",
      BREVO_API_KEY: "",
      BREVO_SENDER_EMAIL: "",
      UPSTASH_REDIS_REST_URL: "",
      UPSTASH_REDIS_REST_TOKEN: "",
      RATE_LIMIT_HMAC_SECRET: "",
      RATE_LIMIT_MEMORY_FALLBACK: "allow",
      VERCEL_ENV: "",
    },
  },
});
