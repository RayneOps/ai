import { Mail, MessageCircle } from "lucide-react";
import type { Metadata } from "next";

import { EnquiryForm } from "@/components/forms/enquiry-form";
import { PageHero } from "@/components/layout/page-hero";
import { BUSINESS_EMAIL, WHATSAPP_DISPLAY, WHATSAPP_URL } from "@/lib/config/site";
import { buildPageMetadata } from "@/lib/seo/metadata";

const PATH = "/contact";

export const metadata: Metadata = buildPageMetadata({
  title: "Start a Project",
  description:
    "Tell RayneOps AI about the process you want to improve. Send an enquiry, or reach us directly by email or WhatsApp. We reply with an honest view of whether we can help.",
  path: PATH,
});

const NEXT_STEPS = [
  "We read your description and check whether we are a sensible fit.",
  "We reply by email, usually with a few questions or a suggestion for a short call.",
  "If it is a fit, we propose a scoped first step in writing before any work begins.",
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        crumb="Contact"
        path={PATH}
        eyebrow="Contact"
        title="Tell us what needs to work better."
        description="A short description is enough to start. Sending an enquiry does not commit you to anything."
      />

      <section aria-label="Enquiry form and contact details">
        <div className="container-page grid gap-12 py-14 sm:py-20 lg:grid-cols-[1fr_1.5fr]">
          <div className="space-y-10">
            <div>
              <h2 className="font-display text-xl font-semibold text-fg">Reach us directly</h2>
              <ul className="mt-4 space-y-3">
                <li>
                  <a
                    href={`mailto:${BUSINESS_EMAIL}`}
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm font-medium text-fg transition-colors hover:border-accent"
                  >
                    <Mail className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <span className="min-w-0 break-words">
                      <span className="block text-xs font-normal text-fg-muted">Email</span>
                      {BUSINESS_EMAIL}
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={WHATSAPP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-xl border border-border bg-surface p-4 text-sm font-medium text-fg transition-colors hover:border-accent"
                  >
                    <MessageCircle className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <span>
                      <span className="block text-xs font-normal text-fg-muted">WhatsApp</span>
                      {WHATSAPP_DISPLAY}
                    </span>
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h2 className="font-display text-xl font-semibold text-fg">What happens next</h2>
              <ol className="mt-4 space-y-3">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                    <span className="font-display font-semibold text-accent">{index + 1}</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <div className="app-window rounded-2xl p-6 sm:p-8">
            <EnquiryForm />
          </div>
        </div>
      </section>
    </>
  );
}
