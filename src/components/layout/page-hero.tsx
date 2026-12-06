import type { ReactNode } from "react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";

export function PageHero({
  crumb,
  path,
  eyebrow,
  title,
  description,
  children,
}: {
  crumb: string;
  path: string;
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="border-b border-border bg-grid">
      <div className="container-page py-8 sm:py-10">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: crumb, href: path },
          ]}
        />
        <div className="py-10 sm:py-14">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-accent">{eyebrow}</p>
          <h1 className="balance-text mt-4 max-w-3xl font-display text-4xl font-semibold leading-[1.1] tracking-tight text-fg sm:text-5xl">{title}</h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-fg-muted">{description}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
