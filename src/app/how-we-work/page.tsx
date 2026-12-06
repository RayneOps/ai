import { Check, Minus } from "lucide-react";
import type { Metadata } from "next";

import { PageHero } from "@/components/layout/page-hero";
import { CtaSection } from "@/components/ui/cta-section";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { PRIMARY_CTA } from "@/lib/data/nav";
import { CLIENT_RESPONSIBILITIES, OUR_RESPONSIBILITIES, PROCESS, WE_WILL_NOT } from "@/lib/data/process";
import { buildPageMetadata } from "@/lib/seo/metadata";

const PATH = "/how-we-work";

export const metadata: Metadata = buildPageMetadata({
  title: "How We Deliver AI and Automation Projects",
  description:
    "How a RayneOps AI engagement runs: discovery, workflow assessment, solution design, implementation, testing and validation, then handover, support or ongoing operations.",
  path: PATH,
});

export default function HowWeWorkPage() {
  return (
    <>
      <PageHero
        crumb="How We Work"
        path={PATH}
        eyebrow="How We Work"
        title="Six stages, each ending in a decision you make."
        description="The same process applies to every build, integration and managed system. Nothing is built before a scope is agreed, and nothing is handed over until it has been tested with your team."
      />

      <section aria-label="Engagement stages" className="border-b border-border">
        <div className="container-page py-16 sm:py-20">
          <ol className="space-y-6">
            {PROCESS.map((stage) => (
              <li key={stage.id} id={stage.id} className="reveal scroll-mt-24 rounded-2xl border border-border bg-surface p-6 sm:p-8">
                <div className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
                  <div>
                    <span className="font-display text-sm font-semibold text-accent">{stage.number}</span>
                    <h2 className="mt-2 font-display text-2xl font-semibold text-fg">{stage.title}</h2>
                    <p className="mt-3 text-base leading-relaxed text-fg-muted">{stage.summary}</p>
                    <ul className="mt-5 space-y-2">
                      {stage.activities.map((activity) => (
                        <li key={activity} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                          {activity}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <dl className="grid content-start gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-border bg-bg p-4">
                      <dt className="text-sm font-semibold text-fg">You provide</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{stage.youProvide}</dd>
                    </div>
                    <div className="rounded-xl border border-border bg-bg p-4">
                      <dt className="text-sm font-semibold text-fg">You receive</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{stage.youReceive}</dd>
                    </div>
                    <div className="rounded-xl border border-human-border bg-human-soft p-4 sm:col-span-2">
                      <dt className="text-sm font-semibold text-fg">Your decision</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-fg-muted">{stage.decision}</dd>
                    </div>
                  </dl>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Section tone="surface" labelledBy="responsibilities-heading">
        <SectionHeading id="responsibilities-heading" eyebrow="Responsibilities" title="What each side brings" />
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-bg p-6">
            <h3 className="font-display text-lg font-semibold text-fg">You provide</h3>
            <ul className="mt-4 space-y-2.5">
              {CLIENT_RESPONSIBILITIES.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-border bg-bg p-6">
            <h3 className="font-display text-lg font-semibold text-fg">We provide</h3>
            <ul className="mt-4 space-y-2.5">
              {OUR_RESPONSIBILITIES.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl border border-dashed border-border-strong p-6">
            <h3 className="font-display text-lg font-semibold text-fg">We will not</h3>
            <ul className="mt-4 space-y-2.5">
              {WE_WILL_NOT.map((item) => (
                <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <CtaSection
        title="Start with discovery."
        description="A short description of the process is enough for a useful first conversation."
        primaryCta={PRIMARY_CTA}
        secondaryCta={{ label: "Explore our services", href: "/services" }}
      />
    </>
  );
}
