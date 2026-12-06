/**
 * Enquiry email designs, defined in code (no Brevo-side templates). Table-based with inline styles so they
 * render in common email clients. All user-supplied values are HTML-escaped. The acknowledgement
 * deliberately does not echo free text from the form, so the form cannot send arbitrary content to third parties.
 */
import { SITE_NAME } from "@/lib/config/site";
import { serviceInterestLabel } from "@/lib/data/service-interests";
import type { Enquiry } from "@/lib/validation/enquiry";

const SOURCE_HOST = "ai.rayneops.dev";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Safe for an email subject: no control characters, bounded length. */
export function subjectSafe(value: string, max = 80): string {
  const clean = value.replace(/[\u0000-\u001F\u007F]+/g, " ").replace(/\s+/g, " ").trim();
  return clean.length > max ? `${clean.slice(0, max - 1)}…` : clean;
}

const COLORS = {
  obsidian: "#0B1020",
  glacier: "#F6F8FC",
  cobalt: "#2563EB",
  teal: "#23C8B5",
  muted: "#4A5670",
  border: "#E3E7EF",
};

function frame(preheader: string, eyebrow: string, title: string, body: string): string {
  return `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:${COLORS.glacier};">
<span style="display:none!important;opacity:0;color:transparent;height:0;width:0;overflow:hidden;">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${COLORS.glacier};padding:24px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#FFFFFF;border:1px solid ${COLORS.border};border-radius:12px;overflow:hidden;font-family:Inter,Segoe UI,Helvetica,Arial,sans-serif;">
<tr><td style="background:${COLORS.obsidian};padding:20px 28px;">
<span style="display:inline-block;width:8px;height:8px;border-radius:4px;background:${COLORS.teal};margin-right:8px;vertical-align:middle;"></span>
<span style="color:${COLORS.glacier};font-size:14px;font-weight:600;letter-spacing:0.04em;vertical-align:middle;">${escapeHtml(SITE_NAME)}</span>
<div style="color:#8794AB;font-size:12px;margin-top:6px;text-transform:uppercase;letter-spacing:0.08em;">${escapeHtml(eyebrow)}</div>
</td></tr>
<tr><td style="padding:28px;">
<h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:${COLORS.obsidian};">${escapeHtml(title)}</h1>
${body}
</td></tr>
<tr><td style="padding:16px 28px;border-top:1px solid ${COLORS.border};color:${COLORS.muted};font-size:12px;line-height:1.5;">
${escapeHtml(SITE_NAME)} · ${SOURCE_HOST}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

function row(label: string, value: string): string {
  return `<tr>
<td style="padding:8px 12px 8px 0;vertical-align:top;color:${COLORS.muted};font-size:13px;width:150px;border-bottom:1px solid ${COLORS.border};">${escapeHtml(label)}</td>
<td style="padding:8px 0;vertical-align:top;color:${COLORS.obsidian};font-size:14px;border-bottom:1px solid ${COLORS.border};">${value}</td>
</tr>`;
}

function multiline(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br>");
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

/** Internal notification to the RayneOps enquiry inbox. */
export function enquiryNotificationEmail(enquiry: Enquiry, submittedAt: Date): RenderedEmail {
  const interest = serviceInterestLabel(enquiry.interest);
  const from = enquiry.organization || enquiry.name;
  const subject = `[RayneOps] New enquiry: ${interest} — ${subjectSafe(from)}`;

  const fields: [string, string][] = [
    ["Name", enquiry.name],
    ["Email", enquiry.email],
    ["Organization", enquiry.organization || "Not provided"],
    ["Service interest", interest],
    ["Timeline", enquiry.timeline || "Not provided"],
    ["WhatsApp or phone", enquiry.phone || "Not provided"],
    ["Privacy notice", "Acknowledged on the form"],
    ["Submitted", `${submittedAt.toISOString()} (UTC)`],
    ["Source", SOURCE_HOST],
  ];

  const body = `
<p style="margin:0 0 20px;color:${COLORS.muted};font-size:14px;line-height:1.6;">A new enquiry was submitted through the RayneOps website. Reply to this email to respond to the sender directly.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:24px;">
${fields
  .map(([label, value]) =>
    row(label, label === "Email" ? `<a href="mailto:${escapeHtml(value)}" style="color:${COLORS.cobalt};">${escapeHtml(value)}</a>` : escapeHtml(value)),
  )
  .join("\n")}
</table>
<h2 style="margin:0 0 8px;font-size:15px;color:${COLORS.obsidian};">Project description</h2>
<div style="margin:0 0 20px;padding:14px 16px;background:${COLORS.glacier};border-left:3px solid ${COLORS.cobalt};border-radius:6px;color:${COLORS.obsidian};font-size:14px;line-height:1.6;">${multiline(enquiry.description)}</div>
<h2 style="margin:0 0 8px;font-size:15px;color:${COLORS.obsidian};">Current tools</h2>
<div style="margin:0;padding:14px 16px;background:${COLORS.glacier};border-left:3px solid ${COLORS.teal};border-radius:6px;color:${COLORS.obsidian};font-size:14px;line-height:1.6;">${enquiry.tools ? multiline(enquiry.tools) : "Not provided"}</div>`;

  const text = [
    "New RayneOps enquiry",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
    "",
    "Project description:",
    enquiry.description,
    "",
    "Current tools:",
    enquiry.tools || "Not provided",
  ].join("\n");

  return { subject, html: frame(`New enquiry from ${from}`, "New enquiry", `Enquiry from ${from}`, body), text };
}

/** Acknowledgement to the visitor. Contains no free text supplied through the form. */
export function enquiryAcknowledgementEmail(enquiry: Enquiry): RenderedEmail {
  const interest = serviceInterestLabel(enquiry.interest);
  const subject = "We received your RayneOps enquiry";

  const body = `
<p style="margin:0 0 16px;color:${COLORS.obsidian};font-size:15px;line-height:1.6;">Thank you for getting in touch. Your enquiry has reached the RayneOps team.</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;margin-bottom:20px;">
${row("Service interest", escapeHtml(interest))}
</table>
<h2 style="margin:0 0 8px;font-size:15px;color:${COLORS.obsidian};">What happens next</h2>
<ol style="margin:0 0 20px;padding-left:20px;color:${COLORS.muted};font-size:14px;line-height:1.7;">
<li>We read your description and check whether we are a sensible fit.</li>
<li>We reply by email, usually with a few questions or a suggestion for a short call.</li>
<li>If it is a fit, we propose a scoped first step in writing before any work begins.</li>
</ol>
<p style="margin:0 0 16px;color:${COLORS.muted};font-size:14px;line-height:1.6;">Please do not send passwords, credentials or confidential documents by email. If you need to add something, reply to this message.</p>
<p style="margin:0;color:${COLORS.muted};font-size:13px;line-height:1.6;">You are receiving this one-off message because this address was entered in the enquiry form on ${SOURCE_HOST}. If you did not submit an enquiry, you can ignore this email.</p>`;

  const text = [
    "Thank you for getting in touch. Your enquiry has reached the RayneOps team.",
    "",
    `Service interest: ${interest}`,
    "",
    "What happens next:",
    "1. We read your description and check whether we are a sensible fit.",
    "2. We reply by email, usually with a few questions or a suggestion for a short call.",
    "3. If it is a fit, we propose a scoped first step in writing before any work begins.",
    "",
    "Please do not send passwords, credentials or confidential documents by email.",
    "",
    `You are receiving this one-off message because this address was entered in the enquiry form on ${SOURCE_HOST}. If you did not submit an enquiry, you can ignore this email.`,
  ].join("\n");

  return { subject, html: frame("Your enquiry has reached the RayneOps team.", "Enquiry received", subject, body), text };
}
