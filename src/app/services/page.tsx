import { Check, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { WorkflowDiagram } from "@/components/diagrams/workflow-diagram";
import { PageHero } from "@/components/layout/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { CtaSection } from "@/components/ui/cta-section";
import { FaqAccordion } from "@/components/ui/faq-accordion";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { contactHref } from "@/lib/data/service-interests";
import { SERVICES, SERVICES_FAQ, type Service } from "@/lib/data/services";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { servicesSchema } from "@/lib/seo/schema";

const PATH = "/services";

export const metadata: Metadata = buildPageMetadata({
  title: "AI Development, Automation & Support Services",
  description:
    "RayneOps AI offers agentic AI development, business process automation, AI integration and engineering, and AI systems maintenance and support, with human approval built in.",
  path: PATH,
});

const DELIVERY = [
  { title: "Custom build", body: "A system designed and built around your workflow." },
  { title: "Integration", body: "AI connected to the tools and data you already use." },
  { title: "Deployment and handover", body: "Released, documented and handed to your team." },
  { title: "Managed AI systems", body: "We operate and improve agreed parts of the system for you." },
];

function ListBlock({ title, items }: { title: string; items: string[] }) {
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

function ServiceSection({ service, index }: { service: Service; index: number }) {
  const headingId = `${service.id}-heading`;
  return (
    <Section id={service.id} tone={index % 2 === 0 ? "default" : "surface"} labelledBy={headingId}>
      <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
        <div>
          <h2 id={headingId} className="balance-text font-display text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            {service.name}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-fg">{service.summary}</p>
          <h3 className="mt-8 font-display text-base font-semibold text-fg">The business problem</h3>
          <p className="mt-3 text-sm leading-relaxed text-fg-muted">{service.problem}</p>
          <Link href={contactHref(service.interest)} className="mt-6 inline-block text-sm font-medium text-accent-text underline underline-offset-4">
            Discuss this work with us
          </Link>
        </div>
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
          <ListBlock title="What we build" items={service.builds} />
          <ListBlock title="What you receive" items={service.receives} />
        </div>
      </div>
      <div className="mt-10">
        <h3 className="sr-only">How the workflow operates</h3>
        <WorkflowDiagram workflow={service.workflow} className={index % 2 === 0 ? "bg-surface" : undefined} />
      </div>
      <div className="mt-6 rounded-xl border border-human-border bg-human-soft p-5">
        <h3 className="flex items-center gap-2 font-display text-base font-semibold text-fg">
          <UserRound className="h-4 w-4 text-human-text" aria-hidden="true" />
          Where human oversight applies
        </h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {service.oversight.map((item) => (
            <li key={item} className="text-sm leading-relaxed text-fg-muted">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={servicesSchema({
          listName: "RayneOps AI services",
          serviceType: "AI engineering and business automation",
          path: PATH,
          services: SERVICES.map((service) => ({ id: service.id, name: service.name, description: service.summary })),
        })}
      />

      <PageHero
        crumb="Services"
        path={PATH}
        eyebrow="Services"
        title="Four service lines that cover the life of an intelligent system."
        description="We design, build, integrate, deploy and maintain AI systems. One process at a time, tested on real examples, with a person approving the steps that matter."
      >
        <nav aria-label="Services on this page" className="mt-10 flex flex-wrap gap-2">
          {SERVICES.map((service) => (
            <a
              key={service.id}
              href={`#${service.id}`}
              className="rounded-full border border-border-strong bg-bg px-4 py-2 text-sm text-fg-muted transition-colors hover:border-accent hover:text-fg"
            >
              {service.name}
            </a>
          ))}
        </nav>
      </PageHero>

      <Section tone="surface" labelledBy="delivery-heading">
        <SectionHeading
          id="delivery-heading"
          eyebrow="Delivery model"
          title="How we deliver"
          description="The same four ways of working apply to every service line."
        />
        <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {DELIVERY.map((item) => (
            <li key={item.title} className="rounded-2xl border border-border bg-bg p-6">
              <h3 className="font-display text-base font-semibold text-fg">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">{item.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      {SERVICES.map((service, index) => (
        <ServiceSection key={service.id} service={service} index={index} />
      ))}

      <Section tone="surface" labelledBy="services-faq-heading">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading id="services-faq-heading" eyebrow="Questions" title="Common questions" />
          <FaqAccordion items={SERVICES_FAQ} />
        </div>
      </Section>

      <CtaSection
        title="Not sure which service line fits?"
        description="Describe what happens today and what a better result would look like. We will map it to the right engineering capability, or tell you it is not a fit."
        primaryCta={{ label: "Start a project", href: contactHref("not-sure") }}
        secondaryCta={{ label: "See how we work", href: "/how-we-work" }}
      />
    </>
  );
}
