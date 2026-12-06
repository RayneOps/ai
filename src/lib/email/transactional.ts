/**
 * Brevo transactional email (POST /v3/smtp/email). This module never creates or updates Brevo contacts
 * and never touches lists. Message content is never logged.
 */
export const BREVO_ENDPOINT = "https://api.brevo.com/v3/smtp/email";

type Env = Record<string, string | undefined>;

export interface TransactionalEmail {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  replyTo?: { email: string; name?: string };
  tags?: string[];
}

export type EmailResult = { sent: true } | { sent: false; reason: "provider-error" | "network-error" };

export interface EmailConfig {
  apiKey: string;
  senderEmail: string;
  senderName: string;
}

export function readEmailConfig(env: Env = process.env): EmailConfig | null {
  const apiKey = env.BREVO_API_KEY?.trim();
  const senderEmail = env.BREVO_SENDER_EMAIL?.trim();
  if (!apiKey || !senderEmail) return null;
  return { apiKey, senderEmail, senderName: env.BREVO_SENDER_NAME?.trim() || "RayneOps" };
}

export async function sendTransactionalEmail(
  message: TransactionalEmail,
  options: { config: EmailConfig; fetchImpl?: typeof fetch },
): Promise<EmailResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const { config } = options;
  try {
    const response = await fetchImpl(BREVO_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        "api-key": config.apiKey,
      },
      body: JSON.stringify({
        sender: { email: config.senderEmail, name: config.senderName },
        to: [message.to],
        ...(message.replyTo ? { replyTo: message.replyTo } : {}),
        subject: message.subject,
        htmlContent: message.html,
        textContent: message.text,
        ...(message.tags?.length ? { tags: message.tags } : {}),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) return { sent: false, reason: "provider-error" };
    return { sent: true };
  } catch {
    return { sent: false, reason: "network-error" };
  }
}
