/**
 * Enquiry handling, independent of the HTTP layer so it can be tested with injected dependencies.
 *
 * Order of operations:
 *  1. Validate (server-side, always).
 *  2. Silently accept bot signals (honeypot, implausibly fast submission) without sending anything.
 *  3. Refuse with 503 if email is not configured. Success is never faked.
 *  4. Reject an identical resubmission within 2 minutes. If that check cannot run (distributed abuse
 *     protection unavailable in production), refuse with 503 before any email is sent.
 *  5. Send the internal notification. Only its acceptance by Brevo counts as success.
 *  6. Send the acknowledgement (rate limited per recipient, Reply-To the enquiry inbox). Its failure,
 *     or an unavailable limiter, only skips it and never changes the result.
 *
 * Nothing is stored here. Identifiers handed to the deps are pseudonymized by src/lib/rate-limit.ts
 * before storage. No Brevo contact is created. Only outcome codes are logged.
 */
import { MIN_FILL_SECONDS } from "@/lib/config/legal";
import { enquiryRecipient } from "@/lib/config/server-env";
import { BUSINESS_EMAIL } from "@/lib/config/site";
import { enquiryAcknowledgementEmail, enquiryNotificationEmail } from "@/lib/email/enquiry-templates";
import { readEmailConfig, sendTransactionalEmail, type EmailConfig } from "@/lib/email/transactional";
import { enquirySchema, fieldErrorsFrom, type EnquiryField } from "@/lib/validation/enquiry";

export const SOURCE_TAG = "RAYNEOPS_SITE";
export const MIN_ELAPSED_MS = MIN_FILL_SECONDS * 1000;
export const FALLBACK_MESSAGE = `Enquiries are temporarily unavailable. Please email ${BUSINESS_EMAIL} directly and we will reply from there.`;
export const SUCCESS_MESSAGE = "Thank you. Your enquiry has been sent, and we will reply by email.";

export type EnquiryOutcome =
  | { status: 201; body: { ok: true; message: string; acknowledgementSent: boolean } }
  | { status: 202; body: { ok: true; message: string } }
  | { status: 400; body: { ok: false; code: "invalid_request"; message: string; fieldErrors: Partial<Record<EnquiryField, string>> } }
  | { status: 409; body: { ok: false; code: "duplicate"; message: string } }
  | { status: 502 | 503; body: { ok: false; code: "delivery_failed" | "service_unavailable"; message: string } };

export interface EnquiryDeps {
  env?: Record<string, string | undefined>;
  fetchImpl?: typeof fetch;
  now?: () => Date;
  /** Receives the submission's raw material; the implementation must pseudonymize it before storing. May throw when unavailable. */
  isDuplicate: (material: string) => Promise<boolean>;
  releaseDuplicate?: (material: string) => Promise<void>;
  /** Limits acknowledgement emails per recipient address (raw, pseudonymized by the implementation). May throw. */
  isAckLimited: (recipient: string) => Promise<boolean>;
  log?: (event: string) => void;
}

export async function processEnquiry(input: unknown, deps: EnquiryDeps): Promise<EnquiryOutcome> {
  const log = deps.log ?? ((event: string) => console.info(`[enquiry] ${event}`));
  const parsed = enquirySchema.safeParse(input);
  if (!parsed.success) {
    return {
      status: 400,
      body: {
        ok: false,
        code: "invalid_request",
        message: "Please correct the highlighted fields and try again.",
        fieldErrors: fieldErrorsFrom(parsed.error),
      },
    };
  }
  const enquiry = parsed.data;

  if (enquiry.website || (enquiry.elapsedMs !== undefined && enquiry.elapsedMs < MIN_ELAPSED_MS)) {
    log("discarded:bot-signal");
    return { status: 202, body: { ok: true, message: SUCCESS_MESSAGE } };
  }

  const config: EmailConfig | null = readEmailConfig(deps.env);
  if (!config) {
    log("unavailable:not-configured");
    return { status: 503, body: { ok: false, code: "service_unavailable", message: FALLBACK_MESSAGE } };
  }

  const fingerprint = `${enquiry.email.toLowerCase()}|${enquiry.interest}|${enquiry.description}`;
  let duplicate: boolean;
  try {
    duplicate = await deps.isDuplicate(fingerprint);
  } catch {
    log("unavailable:abuse-protection");
    return { status: 503, body: { ok: false, code: "service_unavailable", message: FALLBACK_MESSAGE } };
  }
  if (duplicate) {
    log("rejected:duplicate");
    return {
      status: 409,
      body: { ok: false, code: "duplicate", message: "We already received this enquiry a moment ago. There is no need to send it again." },
    };
  }

  const now = deps.now?.() ?? new Date();
  const inbox = enquiryRecipient(deps.env);
  const notification = enquiryNotificationEmail(enquiry, now);
  const notified = await sendTransactionalEmail(
    {
      to: { email: inbox },
      replyTo: { email: enquiry.email, name: enquiry.name },
      subject: notification.subject,
      html: notification.html,
      text: notification.text,
      tags: [SOURCE_TAG, "enquiry-notification"],
    },
    { config, fetchImpl: deps.fetchImpl },
  );

  if (!notified.sent) {
    log(`failed:notification:${notified.reason}`);
    // Allow the visitor to retry immediately: an undelivered enquiry is not a duplicate.
    await deps.releaseDuplicate?.(fingerprint).catch(() => undefined);
    return { status: 502, body: { ok: false, code: "delivery_failed", message: FALLBACK_MESSAGE } };
  }
  log("sent:notification");

  // The enquiry is delivered. Nothing below may turn this into a failure.
  let acknowledgementSent = false;
  try {
    if (await deps.isAckLimited(enquiry.email.toLowerCase())) {
      log("skipped:acknowledgement:limited");
    } else {
      const ack = enquiryAcknowledgementEmail(enquiry);
      const acked = await sendTransactionalEmail(
        {
          // No display name: the name field is free text and must not reach a third party's inbox header.
          to: { email: enquiry.email },
          // Replies to the acknowledgement reach the monitored enquiry inbox, not the sender mailbox.
          replyTo: { email: inbox },
          subject: ack.subject,
          html: ack.html,
          text: ack.text,
          tags: [SOURCE_TAG, "enquiry-acknowledgement"],
        },
        { config, fetchImpl: deps.fetchImpl },
      );
      acknowledgementSent = acked.sent;
      log(acked.sent ? "sent:acknowledgement" : `failed:acknowledgement:${acked.reason}`);
    }
  } catch {
    log("failed:acknowledgement:exception");
  }

  return { status: 201, body: { ok: true, message: SUCCESS_MESSAGE, acknowledgementSent } };
}
