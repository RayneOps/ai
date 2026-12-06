import { NextResponse } from "next/server";

import { BUSINESS_EMAIL } from "@/lib/config/site";
import { FALLBACK_MESSAGE, processEnquiry } from "@/lib/enquiry/process";
import { clientIp, isCrossOrigin, isJsonRequest, parseJson, readBoundedText } from "@/lib/http/api";
import { AbuseProtectionUnavailableError, isDuplicateSubmission, isRateLimited, releaseSubmission } from "@/lib/rate-limit";

const NO_STORE = { "Cache-Control": "no-store" };

function invalid(message: string) {
  return NextResponse.json({ ok: false, code: "invalid_request", message }, { status: 400, headers: NO_STORE });
}

/**
 * The site's one enquiry endpoint.
 *
 * Order: content type → origin → per-IP rate limit → bounded body → JSON → processEnquiry
 * (validation, bot signals, email config, duplicate check, notification, acknowledgement).
 * Every rejection happens before any email is sent.
 */
export async function POST(request: Request) {
  if (!isJsonRequest(request)) {
    return NextResponse.json({ ok: false, code: "invalid_request", message: "Unsupported content type." }, { status: 415, headers: NO_STORE });
  }

  if (isCrossOrigin(request)) {
    return NextResponse.json({ ok: false, code: "forbidden", message: "This request is not allowed." }, { status: 403, headers: NO_STORE });
  }

  let limited: boolean;
  try {
    limited = await isRateLimited(clientIp(request), "enquiry");
  } catch (error) {
    // Distributed abuse protection is unavailable: refuse rather than send email without it.
    const reason = error instanceof AbuseProtectionUnavailableError ? error.reason : "unexpected";
    console.error(`[enquiry] unavailable:abuse-protection:${reason}`);
    return NextResponse.json(
      { ok: false, code: "service_unavailable", message: FALLBACK_MESSAGE },
      { status: 503, headers: { ...NO_STORE, "Retry-After": "300" } },
    );
  }
  if (limited) {
    return NextResponse.json(
      { ok: false, code: "rate_limited", message: `Too many attempts. Please wait a few minutes, or email ${BUSINESS_EMAIL}.` },
      { status: 429, headers: { ...NO_STORE, "Retry-After": "600" } },
    );
  }

  const body = await readBoundedText(request);
  if (!body.ok) return invalid("The enquiry is too large. Please shorten the description.");
  const json = parseJson(body.text);
  if (!json.ok) return invalid("The request could not be read.");

  const outcome = await processEnquiry(json.value, {
    isDuplicate: isDuplicateSubmission,
    releaseDuplicate: releaseSubmission,
    isAckLimited: (recipient) => isRateLimited(recipient, "acknowledgement"),
  });

  return NextResponse.json(outcome.body, { status: outcome.status, headers: NO_STORE });
}
