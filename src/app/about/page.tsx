import type { Metadata } from "next";
import Link from "next/link";

import { PageHero } from "@/components/layout/page-hero";
import { CtaSection } from "@/components/ui/cta-section";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { PARENT_SITE_URL, POSITIONING, SITE_DESCRIPTION } from "@/lib/config/site";
import { PRIMARY_CTA } from "@/lib/data/nav";
import { buildPageMetadata } from "@/lib/seo/metadata";

const PATH = "/about";

export const metadata: Metadata = buildPageMetadata({
  title: "About",
  description:
    "RayneOps AI is the AI engineering and automation practice of RayneOps. What we do, why it exists, and how we work: AI systems engineered for real business operations.",
  path: PATH,
});

const PROBLEMS = [
  "Enquiries and requests that depend on someone sorting an inbox",
  "Information retyped between tools that do not connect",
  "Answers locked in documents that take too long to find",
  "Customer conversations that stop because no one owns the next step",
  "Reporting rebuilt by hand each week or month",
];

const ENGINEERING = [
  { title: "Process before technology", body: "We write down how the work happens before choosing tools. Unclear processes are mapped before anything is built." },
  { title: "The simplest thing that works", body: "Plain automation where the rules are clear, and AI only where the input varies and it earns its place." },
  { title: "Tested on real work", body: "Systems are tested on representative cases before they run unattended, and the known limits are written down." },
  { title: "Built to be maintained", body: "Logging, monitoring, error handling and documentation are part of the work, so the system keeps working after handover." },
];

const PRINCIPLES = [
  { title: "Oversight by design", body: "Approval points are designed into every automated process from the start." },
  { title: "Your systems, your data", body: "We build in accounts your business owns and document what we build." },
  { title: "Central, controlled model access", body: "Model access goes through one gateway we operate. Provider keys stay on the server and never reach a browser or a client application." },
  { title: "Honest measurement", body: "We report what was measured against what was agreed, and we do not promise outcomes we cannot control." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero crumb="About" path={PATH} eyebrow={POSITIONING} title="AI systems engineered for real business operations." description={SITE_DESCRIPTION} />

      <Section tone="surface" labelledBy="why-heading">
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading id="why-heading" eyebrow="Why we exist" title="Access to AI is not the same as a working system" />
          <div className="space-y-4 text-base leading-relaxed text-fg-muted">
            <p>
              Capable AI tools are widely available, yet much of the work inside organizations still runs by hand. The gap is rarely the tool. It is
              a process no one has written down, systems that do not connect, and no one accountable for whether the result actually works.
            </p>
            <p>
              RayneOps AI exists to close that gap. We help businesses move from manual, fragmented processes to intelligent, connected workflows
              through custom AI assistants, agents and automation, integrated into existing operations and supported beyond deployment.
            </p>
          </div>
        </div>
      </Section>

      <Section labelledBy="about-problems-heading">
        <div className="grid gap-12 lg:grid-cols-2">
          <SectionHeading id="about-problems-heading" eyebrow="What we address" title="The kinds of problems we take on" />
          <ul className="space-y-3">
            {PROBLEMS.map((problem) => (
              <li key={problem} className="rounded-xl border border-border bg-surface p-5 text-sm leading-relaxed text-fg-muted">
                {problem}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section tone="dark" labelledBy="engineering-heading">
        <SectionHeading
          id="engineering-heading"
          eyebrow="Engineering approach"
          title="Useful, measurable systems"
          description="A system is finished when it does a defined job reliably and you can see that it does."
        />
        <ul className="mt-12 grid gap-6 sm:grid-cols-2">
          {ENGINEERING.map((item) => (
            <li key={item.title} className="rounded-2xl border border-border bg-surface p-6">
              <h3 className="font-display text-lg font-semibold text-fg">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section labelledBy="principles-heading">
        <SectionHeading id="principles-heading" eyebrow="Operating principles" title="How we run engagements" />
        <ul className="mt-12 grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2">
          {PRINCIPLES.map((principle) => (
            <li key={principle.title} className="bg-surface p-6 sm:p-8">
              <h3 className="font-display text-lg font-semibold text-fg">{principle.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{principle.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-10 max-w-2xl text-sm leading-relaxed text-fg-muted">
          See{" "}
          <Link href="/how-we-work" className="text-accent-text underline underline-offset-2">
            how an engagement runs
          </Link>
          , from discovery to handover. RayneOps AI is part of{" "}
          <a href={PARENT_SITE_URL} className="text-accent-text underline underline-offset-2">
            RayneOps
          </a>
          , the parent technology brand.
        </p>
      </Section>

      <CtaSection
        title="Have a process that should work better?"
        description="Tell us what happens today and what you would like to change."
        primaryCta={PRIMARY_CTA}
        secondaryCta={{ label: "Explore the solutions", href: "/solutions" }}
      />
    </>
  );
}
