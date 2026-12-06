import { ArrowRight, Check, Minus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { HeroDiagram, HeroDiagramCompact } from "@/components/diagrams/hero-diagram";
import { WorkflowDiagram } from "@/components/diagrams/workflow-diagram";
import { Button } from "@/components/ui/button";
import { CtaSection } from "@/components/ui/cta-section";
import { FaqAccordion } from "@/components/ui/faq-accordion";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { POSITIONING, SITE_DESCRIPTION } from "@/lib/config/site";
import { PRIMARY_CTA } from "@/lib/data/nav";
import { OVERSIGHT_PRINCIPLES, PROCESS } from "@/lib/data/process";
import { SERVICES } from "@/lib/data/services";
import { SOLUTIONS } from "@/lib/data/solutions";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Engineering and Automation for Business | RayneOps AI",
  description: SITE_DESCRIPTION,
  path: "/",
  absoluteTitle: true,
});

const PROBLEMS = [
  { title: "Enquiries wait too long", body: "Requests arrive faster than they can be sorted, and the important ones are not always answered first." },
  { title: "The same details are typed twice", body: "Information moves between tools by copy and paste, and errors are found late." },
  { title: "Answers are hard to find", body: "Policies and procedures exist, but finding the right one takes longer than it should." },
  { title: "Routine steps take skilled time", body: "Multi-step administration fills hours that could go to work that needs judgement." },
  { title: "Follow-up depends on memory", body: "Leads, requests and conversations stall because no one owns the next step." },
  { title: "A chatbot is not a system", body: "A generic assistant has no process, no limits and no record. Real operations need all three." },
];

const SUITABLE = [
  { name: "Small and medium-sized businesses", body: "Teams whose operations run on inboxes, spreadsheets and goodwill, and who want them to run on a system." },
  { name: "Hotels and hospitality operators", body: "Properties where the front desk answers the same guest questions at all hours." },
  { name: "Real estate agencies", body: "Agencies that receive more property enquiries than agents can answer promptly." },
  { name: "Professional service firms", body: "Practices with document-heavy or customer-facing workflows where speed and care both matter." },
];

const NOT_A_FIT = [
  "You want a generic chatbot with no process behind it",
  "You want a guaranteed saving, lead count or revenue figure",
  "You need a self-service software subscription today",
];

const EXPECT = ["A scope agreed before work starts", "Measures agreed in advance", "Systems in accounts you own"];

const FAQ = [
  {
    question: "What does RayneOps AI do?",
    answer:
      "We design, build, integrate, deploy and maintain intelligent systems for businesses: AI assistants, agentic workflows and automation. We take one process at a time, test it on real work, and keep a person in charge of the decisions that matter.",
  },
  {
    question: "Are the three solutions products I can subscribe to?",
    answer:
      "No. They are demonstration solutions and configurable foundations for custom client builds. We adapt one to your business, integrate it with your tools, deploy it and hand it over, or operate it for you.",
  },
  {
    question: "Do you guarantee results?",
    answer: "No. We commit to a defined scope and to measuring progress against metrics agreed before work starts. Results depend on your process and your follow-through.",
  },
  {
    question: "How is pricing decided?",
    answer: "Each engagement is scoped after discovery. You receive a written proposal with scope and pricing before any build begins.",
  },
  {
    question: "Will the AI act without a person?",
    answer: "Only where you decide it should, and only after testing. Consequential actions keep a human approval step by default.",
  },
  {
    question: "Who owns what you build?",
    answer: "Configuration is done in accounts your business owns wherever possible, and ownership is set out in the written project agreement.",
  },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-border bg-grid">
        <div className="container-page grid gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent-text">{POSITIONING}</p>
            <h1 className="balance-text mt-4 font-display text-4xl font-semibold leading-[1.08] tracking-tight text-fg sm:text-5xl lg:text-6xl">
              Intelligent systems. Engineered for business.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-fg-muted">
              We design, build, integrate and maintain AI assistants, agentic workflows and automation around how your business actually runs,
              with a person approving the steps that matter.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button href={PRIMARY_CTA.href} size="lg">
                {PRIMARY_CTA.label}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button href="/solutions" variant="secondary" size="lg">
                Explore the solutions
              </Button>
            </div>
          </div>
          <div>
            <div className="app-window hidden rounded-2xl p-5 sm:block">
              <HeroDiagram className="h-auto w-full" />
            </div>
            <div className="sm:hidden">
              <HeroDiagramCompact />
            </div>
          </div>
        </div>
      </section>

      <Section id="solutions" tone="surface" labelledBy="solutions-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="solutions-heading"
            eyebrow="Demonstration solutions"
            title="Three ways we show the approach"
            description="Each is a working foundation we adapt to a client: your knowledge, your rules, your tools. They are starting points for a custom build, not off-the-shelf subscriptions."
          />
          <Link href="/solutions" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent-text hover:underline">
            All solutions
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-6 lg:grid-cols-3">
          {SOLUTIONS.map((solution) => (
            <li key={solution.slug} className="reveal flex flex-col rounded-2xl border border-border bg-bg p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent-text">Solution {solution.number}</p>
              <h3 className="mt-3 font-display text-xl font-semibold text-fg">{solution.name}</h3>
              <p className="mt-3 flex-1 text-base leading-relaxed text-fg-muted">{solution.short}</p>
              <Link
                href={`/solutions/${solution.slug}`}
                className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text hover:underline"
              >
                See how it works
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="services-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="services-heading"
            eyebrow="Services"
            title="From first agent to supported system"
            description="Four service lines cover the full life of an intelligent system."
          />
          <Link href="/services" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent-text hover:underline">
            All services
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {SERVICES.map((service) => (
            <li key={service.id} className="bg-surface p-7">
              <h3 className="font-display text-lg font-semibold text-fg">{service.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{service.summary}</p>
              <Link href={`/services#${service.id}`} className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-accent-text hover:underline">
                Learn more
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="dark" labelledBy="examples-heading">
        <SectionHeading
          id="examples-heading"
          eyebrow="Example workflows"
          title="What these systems do, step by step"
          description="Two illustrative workflows. The human checkpoint is designed in from the start."
        />
        <div className="mt-12 space-y-6">
          <WorkflowDiagram workflow={SERVICES[1].workflow} />
          <WorkflowDiagram workflow={SOLUTIONS[1].workflow} />
        </div>
      </Section>

      <Section labelledBy="problems-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            id="problems-heading"
            eyebrow="Problems we address"
            title="Most operational problems live in the gaps between steps"
            description="The issue is rarely effort. It is that people, tools and information are not connected, so work leaks out between them."
          />
          <ul className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
            {PROBLEMS.map((problem) => (
              <li key={problem.title} className="bg-surface p-6">
                <h3 className="font-display text-base font-semibold text-fg">{problem.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{problem.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="surface" labelledBy="process-heading">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            id="process-heading"
            eyebrow="How we work"
            title="Six stages, each ending in a decision you make"
            description="Nothing is built before a scope is agreed, and nothing is handed over until it has been tested with your team."
          />
          <Link href="/how-we-work" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-accent-text hover:underline">
            How an engagement works
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <ol className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {PROCESS.map((stage) => (
            <li key={stage.id} className="bg-bg p-6">
              <span className="font-display text-sm font-semibold text-accent-text">{stage.number}</span>
              <h3 className="mt-2 font-display text-lg font-semibold text-fg">{stage.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{stage.summary}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section labelledBy="audience-heading">
        <SectionHeading
          id="audience-heading"
          eyebrow="Who we help"
          title="Organizations with repeatable work that still runs by hand"
          description="We work best where a process is clear enough to write down and important enough to get right."
        />
        <div className="mt-12 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <ul className="grid gap-4 sm:grid-cols-2">
            {SUITABLE.map((audience) => (
              <li key={audience.name} className="rounded-2xl border border-border bg-surface p-6">
                <h3 className="font-display text-lg font-semibold text-fg">{audience.name}</h3>
                <p className="mt-2 text-sm leading-relaxed text-fg-muted">{audience.body}</p>
              </li>
            ))}
          </ul>
          <aside aria-labelledby="not-fit-heading" className="rounded-2xl border border-dashed border-border-strong p-6">
            <h3 id="not-fit-heading" className="font-display text-lg font-semibold text-fg">
              Probably not a fit if
            </h3>
            <ul className="mt-4 space-y-3">
              {NOT_A_FIT.map((item) => (
                <li key={item} className="flex gap-3 text-sm leading-relaxed text-fg-muted">
                  <Minus className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-6 border-t border-border pt-5 text-sm font-medium text-fg">What you can expect from us</p>
            <ul className="mt-3 space-y-2">
              {EXPECT.map((item) => (
                <li key={item} className="flex gap-3 text-sm text-fg-muted">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </Section>

      <Section tone="surface" labelledBy="safeguards-heading">
        <SectionHeading
          id="safeguards-heading"
          eyebrow="Safeguards"
          title="Automation with people in charge"
          description="Every system we design follows the same four rules."
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {OVERSIGHT_PRINCIPLES.map((principle) => (
            <li key={principle.title} className="rounded-2xl border border-human-border bg-human-soft p-6">
              <h3 className="font-display text-base font-semibold text-fg">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{principle.detail}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="faq-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="faq-heading" eyebrow="Questions" title="Plain answers" />
          <FaqAccordion items={FAQ} />
        </div>
      </Section>

      <CtaSection
        title="Have a workflow that needs an intelligent system?"
        description="Tell us what your business does and what is slowing it down. We will tell you honestly whether an agent, plain automation, both or neither is the right answer."
        primaryCta={PRIMARY_CTA}
        secondaryCta={{ label: "See how we work", href: "/how-we-work" }}
      />
    </>
  );
}
