/**
 * Facts the /legal page depends on, kept with the limits the code enforces so the two cannot drift.
 *
 * Operator identity: RayneOps is an unregistered business brand operating in Nigeria. Do not describe it
 * as incorporated, CAC-registered or a limited company, and do not add a registration number or address
 * unless the owner supplies real ones.
 *
 * Deliberately not stated (owner to confirm, never to be guessed): a fixed retention period, governing
 * law, a postal address, or a lawful basis under a specific statute.
 */
export const LEGAL_LAST_UPDATED = "8 November 2026";

export const RATE_LIMIT_MAX_REQUESTS = 5;
export const RATE_LIMIT_WINDOW_MINUTES = 10;
export const DUPLICATE_WINDOW_MINUTES = 2;
/**
 * Longest any rate-limiting record can exist. Upstash's sliding window sets a key expiry of twice the
 * window plus one second, so 10-minute windows last up to 21 minutes.
 */
export const RATE_LIMIT_RECORD_MAX_MINUTES = 21;
export const MAX_BODY_KILOBYTES = 16;
/** Forms completed faster than this are treated as automated. */
export const MIN_FILL_SECONDS = 3;
