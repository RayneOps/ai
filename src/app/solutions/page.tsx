import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { CtaSection } from "@/components/ui/cta-section";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { contactHref } from "@/lib/data/service-interests";
import { SOLUTIONS, SOLUTION_STATUS } from "@/lib/data/solutions";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { servicesSchema } from "@/lib/seo/schema";

const PATH = "/solutions";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Solutions: Business Operations, Hotel and Real Estate",
  description:
    "Three demonstration solutions that act as configurable foundations for custom client builds: an AI Business Operations Assistant, an AI Hotel Receptionist and an AI Real Estate Sales Agent.",
  path: PATH,
});

export default function SolutionsPage() {
  return (
    <>
      <JsonLd
        data={servicesSchema({
          listName: "RayneOps AI demonstration solutions",
          serviceType: "Custom AI assistant development",
          path: PATH,
          services: SOLUTIONS.map((solution) => ({ id: solution.slug, name: solution.name, description: solution.summary })),
        })}
      />
      <PageHero
        crumb="Solutions"
        path={PATH}
        eyebrow="Demonstration solutions"
        title="Three foundations we adapt to your business."
        description="These solutions show how we engineer intelligent systems. Each one can be configured, integrated and extended for a specific client."
      />

      <Section tone="surface" labelledBy="status-heading">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="status-heading" eyebrow="What these are" title="Starting points, not subscriptions" />
          <p className="rounded-2xl border border-border bg-bg p-6 text-base leading-relaxed text-fg-muted">{SOLUTION_STATUS}</p>
        </div>
      </Section>

      {SOLUTIONS.map((solution, index) => {
        const headingId = `${solution.slug}-heading`;
        return (
          <Section key={solution.slug} id={solution.slug} tone={index % 2 === 0 ? "default" : "surface"} labelledBy={headingId}>
            <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent-text">Solution {solution.number}</p>
                <h2 id={headingId} className="balance-text mt-3 font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
                  {solution.name}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-fg">{solution.summary}</p>
                <p className="mt-4 text-sm leading-relaxed text-fg-muted">
                  <span className="font-medium text-fg">Built for: </span>
                  {solution.forWhom}
                </p>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3">
                  <Link
                    href={`/solutions/${solution.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-text hover:underline"
                  >
                    See how it works
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link href={contactHref(solution.interest)} className="text-sm font-medium text-fg-muted underline underline-offset-4 hover:text-fg">
                    Ask for a walkthrough
                  </Link>
                </div>
              </div>
              <div>
                <h3 className="font-display text-base font-semibold text-fg">What it covers</h3>
                <ul className="mt-3 space-y-2.5">
                  {solution.covers.map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Section>
        );
      })}

      <CtaSection
        title="See a solution adapted to your industry."
        description="Each demonstration solution can be configured, integrated and extended for a specific client. Tell us about your workflow and we will say which foundation, if any, fits."
        primaryCta={{ label: "Enquire about a custom build", href: contactHref("custom-build") }}
        secondaryCta={{ label: "See our services", href: "/services" }}
      />
    </>
  );
}
