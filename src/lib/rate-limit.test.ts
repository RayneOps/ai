import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { RATE_LIMIT_RECORD_MAX_MINUTES } from "@/lib/config/legal";
import { inMemoryKeys, inMemoryRecordCount, isDuplicateSubmission, isRateLimited, releaseSubmission, resetRateLimitState } from "@/lib/rate-limit";

beforeEach(() => resetRateLimitState());
afterEach(() => vi.useRealTimers());

describe("in-memory rate limiting", () => {
  it("allows five requests per scope and key, then limits", async () => {
    for (let i = 0; i < 5; i += 1) expect(await isRateLimited("1.2.3.4", "enquiry")).toBe(false);
    expect(await isRateLimited("1.2.3.4", "enquiry")).toBe(true);
    expect(await isRateLimited("5.6.7.8", "enquiry")).toBe(false);
    expect(await isRateLimited("1.2.3.4", "acknowledgement")).toBe(false);
  });

  it("allows one acknowledgement per recipient per window", async () => {
    expect(await isRateLimited("ada@example.com", "acknowledgement")).toBe(false);
    expect(await isRateLimited("ada@example.com", "acknowledgement")).toBe(true);
    expect(await isRateLimited("grace@example.com", "acknowledgement")).toBe(false);
  });

  it("holds only pseudonyms, never raw identifiers or enquiry text", async () => {
    await isRateLimited("1.2.3.4", "enquiry");
    await isRateLimited("ada@example.com", "acknowledgement");
    await isDuplicateSubmission("ada@example.com|not-sure|We answer every enquiry by hand");
    const keys = inMemoryKeys().join(" ");
    expect(inMemoryKeys()).toHaveLength(3);
    for (const raw of ["1.2.3.4", "ada@example.com", "by hand"]) expect(keys).not.toContain(raw);
  });

  it("detects and releases duplicate fingerprints", async () => {
    expect(await isDuplicateSubmission("abc")).toBe(false);
    expect(await isDuplicateSubmission("abc")).toBe(true);
    await releaseSubmission("abc");
    expect(await isDuplicateSubmission("abc")).toBe(false);
  });

  it("deletes IP addresses and hashes within the period stated in the Privacy Policy", async () => {
    vi.useFakeTimers();
    await isRateLimited("1.2.3.4", "enquiry");
    await isDuplicateSubmission("abc");
    expect(inMemoryRecordCount()).toBe(2);

    vi.advanceTimersByTime(RATE_LIMIT_RECORD_MAX_MINUTES * 60 * 1000);
    await isRateLimited("9.9.9.9", "enquiry");
    // Only the new request's record remains.
    expect(inMemoryRecordCount()).toBe(1);
  });
});
