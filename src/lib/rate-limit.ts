/**
 * Rate limiting and duplicate-submission detection for the enquiry form.
 *
 * Storage: Upstash Redis (UPSTASH_REDIS_REST_URL / UPSTASH_REDIS_REST_TOKEN, server-only). Every key this
 * site writes starts with `rayneops:ai:`.
 *
 * Pseudonymization: every identifier (IP address, email address, submission fingerprint) is replaced by
 * an HMAC-SHA256 keyed with RATE_LIMIT_HMAC_SECRET before it is stored anywhere, in Redis or in memory.
 * Redis never holds a raw IP address, email address or enquiry text. The HMACs are still pseudonymous
 * personal data, not anonymous data: anyone holding the secret could test a guess.
 *
 * Failure policy:
 *  - Strict mode: Upstash and the HMAC secret are required. If either is missing, or Redis errors or
 *    times out, these functions throw AbuseProtectionUnavailableError and the endpoint answers 503 with
 *    the direct email address. No email is sent without distributed protection.
 *  - Memory-fallback mode: an in-memory, per-instance store, for local development and automated tests.
 *  Strict is the default whenever NODE_ENV is "production" and is always enforced on Vercel Production,
 *  whatever RATE_LIMIT_MEMORY_FALLBACK says.
 */
import { createHmac } from "node:crypto";

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

import { DUPLICATE_WINDOW_MINUTES, RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW_MINUTES } from "@/lib/config/legal";

type Env = Record<string, string | undefined>;

export const KEY_PREFIX = "rayneops:ai";
/** Acknowledgement emails one address can receive per window: limits use of the form against third parties. */
export const MAX_ACKNOWLEDGEMENTS = 1;
const WINDOW_MS = RATE_LIMIT_WINDOW_MINUTES * 60 * 1000;
export const DUPLICATE_WINDOW_MS = DUPLICATE_WINDOW_MINUTES * 60 * 1000;
/** Upper bound for one Redis round trip, including retries, before protection counts as unavailable. */
const REDIS_TIMEOUT_MS = 3000;
const MIN_SECRET_LENGTH = 32;
/** Used only in memory-fallback mode when no secret is configured. Never valid in strict mode. */
const DEVELOPMENT_SECRET = "rayneops-site-development-only-hmac-secret";

export type Scope = "enquiry" | "acknowledgement" | "request-access";
const LIMITS: Record<Scope, number> = {
  enquiry: RATE_LIMIT_MAX_REQUESTS,
  acknowledgement: MAX_ACKNOWLEDGEMENTS,
  // Reserved scope for a second form; counted separately from the enquiry form.
  "request-access": RATE_LIMIT_MAX_REQUESTS,
};

export type UnavailableReason = "not-configured" | "secret-missing" | "redis-error" | "redis-timeout";

/** Distributed abuse protection cannot be guaranteed, so the request must not proceed. */
export class AbuseProtectionUnavailableError extends Error {
  constructor(readonly reason: UnavailableReason) {
    super(`Abuse protection unavailable: ${reason}`);
    this.name = "AbuseProtectionUnavailableError";
  }
}

/** True when the in-memory fallback may be used. Never true on Vercel Production. */
export function memoryFallbackAllowed(env: Env = process.env): boolean {
  if (env.VERCEL_ENV === "production") return false;
  const flag = env.RATE_LIMIT_MEMORY_FALLBACK?.trim().toLowerCase();
  if (flag === "allow") return true;
  if (flag === "deny") return false;
  return env.NODE_ENV !== "production";
}

function hmacSecret(fallback: boolean): string {
  const secret = process.env.RATE_LIMIT_HMAC_SECRET?.trim();
  if (secret && secret.length >= MIN_SECRET_LENGTH) return secret;
  if (fallback) return DEVELOPMENT_SECRET;
  throw new AbuseProtectionUnavailableError("secret-missing");
}

/** Keyed, purpose-specific pseudonym for an identifier. The input is never stored. */
export function pseudonymize(purpose: string, value: string, fallback = memoryFallbackAllowed()): string {
  return createHmac("sha256", hmacSecret(fallback)).update(`${KEY_PREFIX}:${purpose}:${value}`).digest("hex");
}

let redis: Redis | null | undefined;
const limiters = new Map<Scope, Ratelimit>();
let warned = false;

function getRedis(): Redis | null {
  if (redis !== undefined) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  redis = url && token
    ? new Redis({
        url,
        token,
        enableTelemetry: false,
        retry: { retries: 1, backoff: () => 100 },
        signal: () => AbortSignal.timeout(REDIS_TIMEOUT_MS),
      })
    : null;
  return redis;
}

function limiterFor(scope: Scope, client: Redis): Ratelimit {
  let limiter = limiters.get(scope);
  if (!limiter) {
    limiter = new Ratelimit({
      redis: client,
      limiter: Ratelimit.slidingWindow(LIMITS[scope], `${RATE_LIMIT_WINDOW_MINUTES} m`),
      prefix: `${KEY_PREFIX}:ratelimit:${scope}`,
      // Visitor usage statistics must not be built in Upstash.
      analytics: false,
      // On timeout Ratelimit lets the request through; that result is treated as unavailable below.
      timeout: REDIS_TIMEOUT_MS,
    });
    limiters.set(scope, limiter);
  }
  return limiter;
}

/** Resolves the store for this request, or throws when strict mode cannot be satisfied. */
function storeFor(): { client: Redis | null; fallback: boolean } {
  const fallback = memoryFallbackAllowed();
  const client = getRedis();
  if (!client) {
    if (!fallback) throw new AbuseProtectionUnavailableError("not-configured");
    if (!warned && process.env.NODE_ENV === "production") {
      warned = true;
      console.warn("[rate-limit] Upstash is not configured; using the in-memory fallback (RATE_LIMIT_MEMORY_FALLBACK).");
    }
  }
  return { client, fallback };
}

// ---- In-memory fallback (development and tests only). Holds pseudonyms, never raw identifiers. ----

const hits = new Map<string, number[]>();
const recent = new Map<string, number>();

/** Deletes expired in-memory records, so the fallback never holds records longer than the stated windows. */
function pruneExpired(now: number) {
  for (const [key, timestamps] of hits) {
    if (timestamps.every((t) => now - t >= WINDOW_MS)) hits.delete(key);
  }
  for (const [fingerprint, seenAt] of recent) {
    if (now - seenAt >= DUPLICATE_WINDOW_MS) recent.delete(fingerprint);
  }
}

function limitedInMemory(scope: Scope, id: string, now = Date.now()): boolean {
  pruneExpired(now);
  const key = `${scope}:${id}`;
  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (timestamps.length >= LIMITS[scope]) {
    hits.set(key, timestamps);
    return true;
  }
  timestamps.push(now);
  hits.set(key, timestamps);
  return false;
}

function duplicateInMemory(id: string, now = Date.now()): boolean {
  pruneExpired(now);
  const last = recent.get(id);
  if (last && now - last < DUPLICATE_WINDOW_MS) return true;
  recent.set(id, now);
  return false;
}

// ---- Public API ----

/** True when `identifier` has used its allowance within `scope`. Throws AbuseProtectionUnavailableError in strict mode. */
export async function isRateLimited(identifier: string, scope: Scope): Promise<boolean> {
  const { client, fallback } = storeFor();
  const id = pseudonymize(scope, identifier, fallback);
  if (client) {
    try {
      const result = await limiterFor(scope, client).limit(id);
      if (result.reason === "timeout") throw new AbuseProtectionUnavailableError("redis-timeout");
      return !result.success;
    } catch (error) {
      if (!fallback) {
        throw error instanceof AbuseProtectionUnavailableError ? error : new AbuseProtectionUnavailableError("redis-error");
      }
    }
  }
  return limitedInMemory(scope, id);
}

/**
 * True when the same submission (passed as its raw material, hashed here) was seen within 2 minutes.
 * Throws AbuseProtectionUnavailableError in strict mode.
 */
export async function isDuplicateSubmission(material: string): Promise<boolean> {
  const { client, fallback } = storeFor();
  const id = pseudonymize("dedupe", material, fallback);
  if (client) {
    try {
      const result = await client.set(`${KEY_PREFIX}:dedupe:${id}`, 1, { nx: true, px: DUPLICATE_WINDOW_MS });
      return result === null;
    } catch {
      if (!fallback) throw new AbuseProtectionUnavailableError("redis-error");
    }
  }
  return duplicateInMemory(id);
}

/** Forgets a submission, so one whose delivery failed can be retried at once. Best effort; never throws. */
export async function releaseSubmission(material: string): Promise<void> {
  let id: string;
  try {
    id = pseudonymize("dedupe", material);
  } catch {
    return;
  }
  recent.delete(id);
  const client = getRedis();
  if (!client) return;
  try {
    await client.del(`${KEY_PREFIX}:dedupe:${id}`);
  } catch {
    // The key expires on its own after 2 minutes.
  }
}

/** Test helper: number of in-memory records currently held. */
export function inMemoryRecordCount(): number {
  return hits.size + recent.size;
}

/** Test helper: in-memory keys currently held. */
export function inMemoryKeys(): string[] {
  return [...hits.keys(), ...recent.keys()];
}

/** Test helper: clears in-memory state and re-reads configuration. */
export function resetRateLimitState() {
  hits.clear();
  recent.clear();
  limiters.clear();
  redis = undefined;
  warned = false;
}
