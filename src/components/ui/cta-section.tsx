import { Button } from "@/components/ui/button";

export function CtaSection({
  title,
  description,
  primaryCta,
  secondaryCta,
}: {
  title: string;
  description: string;
  primaryCta: { label: string; href: string };
  secondaryCta?: { label: string; href: string };
}) {
  return (
    <section aria-labelledby="cta-heading" className="theme-obsidian bg-bg text-fg">
      <div className="container-page py-20 sm:py-24">
        <h2 id="cta-heading" className="balance-text max-w-2xl font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {title}
        </h2>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted">{description}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button href={primaryCta.href} size="lg">
            {primaryCta.label}
          </Button>
          {secondaryCta ? (
            <Button href={secondaryCta.href} variant="secondary" size="lg">
              {secondaryCta.label}
            </Button>
          ) : null}
        </div>
      </div>
    </section>
  );
}
