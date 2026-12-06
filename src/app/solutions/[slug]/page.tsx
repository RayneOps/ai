import { Check, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { WorkflowDiagram } from "@/components/diagrams/workflow-diagram";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { CtaSection } from "@/components/ui/cta-section";
import { IllustrativeBadge } from "@/components/ui/illustrative-badge";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { contactHref } from "@/lib/data/service-interests";
import { SOLUTIONS, SOLUTION_STATUS, getSolution } from "@/lib/data/solutions";
import { buildPageMetadata } from "@/lib/seo/metadata";

export function generateStaticParams() {
  return SOLUTIONS.map((solution) => ({ slug: solution.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) return {};
  return buildPageMetadata({ title: solution.name, description: solution.summary, path: `/solutions/${solution.slug}` });
}

function List({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h3 className="font-display text-base font-semibold text-fg">{title}</h3>
      <ul className="mt-3 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex gap-2.5 text-sm leading-relaxed text-fg-muted">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function SolutionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const solution = getSolution(slug);
  if (!solution) notFound();
  const path = `/solutions/${solution.slug}`;
  const others = SOLUTIONS.filter((item) => item.slug !== solution.slug);

  return (
    <>
      <section className="border-b border-border bg-grid">
        <div className="container-page py-8 sm:py-10">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Solutions", href: "/solutions" },
              { label: solution.name, href: path },
            ]}
          />
          <div className="py-10 sm:py-14">
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent-text">Solution {solution.number}</p>
            <h1 className="balance-text mt-4 max-w-3xl font-display text-4xl font-semibold leading-[1.1] tracking-tight text-fg sm:text-5xl">
              {solution.name}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-muted">{solution.summary}</p>
            <p className="mt-6 max-w-2xl rounded-xl border border-border bg-surface p-4 text-sm leading-relaxed text-fg-muted">{SOLUTION_STATUS}</p>
          </div>
        </div>
      </section>

      <Section tone="surface" labelledBy="problems-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="problems-heading" eyebrow="The problem" title="Who it is for" description={solution.forWhom} />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
            {solution.problems.map((problem) => (
              <li key={problem} className="bg-bg p-6 text-sm leading-relaxed text-fg-muted">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section labelledBy="covers-heading">
        <SectionHeading id="covers-heading" eyebrow="What it covers" title="Capabilities of the foundation" />
        <div className="mt-10 grid gap-10 lg:grid-cols-3">
          <List title="Capabilities" items={solution.covers} />
          <List title="What the data model holds" items={solution.foundation} />
          <List title="Adapted for a client" items={solution.adapt} />
        </div>
      </Section>

      <Section tone="dark" labelledBy="workflow-heading">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeading id="workflow-heading" eyebrow="Example workflow" title="How a request moves through it" />
          <IllustrativeBadge />
        </div>
        <div className="mt-10">
          <WorkflowDiagram workflow={solution.workflow} />
        </div>
      </Section>

      <Section labelledBy="oversight-heading">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            id="oversight-heading"
            eyebrow="Safeguards"
            title="Where a person stays in control"
            description="The same four rules apply to each system we design."
          />
          <div className="rounded-2xl border border-human-border bg-human-soft p-6">
            <h3 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
              <UserRound className="h-4 w-4 text-human-text" aria-hidden="true" />
              Human oversight in this solution
            </h3>
            <ul className="mt-4 space-y-3">
              {solution.oversight.map((item) => (
                <li key={item} className="text-sm leading-relaxed text-fg-muted">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section tone="surface" labelledBy="others-heading">
        <SectionHeading id="others-heading" eyebrow="More solutions" title="Other demonstration solutions" />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2">
          {others.map((item) => (
            <li key={item.slug} className="rounded-2xl border border-border bg-bg p-6">
              <h3 className="font-display text-lg font-semibold text-fg">{item.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{item.short}</p>
              <Link href={`/solutions/${item.slug}`} className="mt-4 inline-block text-sm font-medium text-accent-text hover:underline">
                See how it works
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <CtaSection
        title="Want this adapted to your business?"
        description="Tell us how your team works today. We will say whether this foundation fits, and what a custom build would involve."
        primaryCta={{ label: "Ask for a walkthrough", href: contactHref(solution.interest) }}
        secondaryCta={{ label: "See how we work", href: "/how-we-work" }}
      />
    </>
  );
}
