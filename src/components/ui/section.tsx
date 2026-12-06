import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

const TONES = {
  default: "",
  surface: "bg-surface",
  dark: "theme-obsidian bg-bg text-fg",
} as const;

export function Section({
  id,
  tone = "default",
  labelledBy,
  className,
  children,
}: {
  id?: string;
  tone?: keyof typeof TONES;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("scroll-mt-20 border-b border-border", TONES[tone], className)}>
      <div className="container-page py-16 sm:py-24">{children}</div>
    </section>
  );
}
