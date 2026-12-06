import type { StepKind, Workflow } from "@/lib/data/workflows";
import { cn } from "@/lib/utils";

export const STEP_KIND_LABEL: Record<StepKind, string> = {
  trigger: "Trigger",
  ai: "AI-assisted",
  system: "Automated",
  human: "Human checkpoint",
  output: "Outcome",
};

const NODE_CLASSES: Record<StepKind, string> = {
  trigger: "border-border-strong bg-surface",
  ai: "border-accent-soft-border bg-accent-soft",
  system: "border-border-strong bg-surface",
  human: "border-human-border bg-human-soft",
  output: "border-fg/25 bg-surface",
};

const KIND_TEXT: Record<StepKind, string> = {
  trigger: "text-fg-subtle",
  ai: "text-accent-text",
  system: "text-fg-subtle",
  human: "text-human-text",
  output: "text-fg-subtle",
};

const COLUMNS: Record<number, string> = {
  4: "lg:grid-cols-4",
  5: "lg:grid-cols-5",
  6: "lg:grid-cols-6",
};

/**
 * An illustrative workflow, rendered as an ordered list so it reads correctly to assistive technology.
 * Vertical on small screens, horizontal from the lg breakpoint.
 */
export function WorkflowDiagram({ workflow, className }: { workflow: Workflow; className?: string }) {
  const count = workflow.steps.length;
  return (
    <figure className={cn("rounded-xl border border-border bg-bg p-5 sm:p-6", className)}>
      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <div>
          <p className="font-display text-lg font-semibold text-fg">{workflow.title}</p>
          <p className="mt-1 text-sm text-fg-muted">{workflow.scenario}</p>
        </div>
        <span className="text-[0.6875rem] font-medium uppercase tracking-[0.12em] text-fg-subtle">Illustrative workflow</span>
      </figcaption>
      <ol className={cn("mt-6 grid", COLUMNS[count])} aria-label={`${workflow.title}: ${count} steps`}>
        {workflow.steps.map((step, index) => {
          const last = index === count - 1;
          return (
            <li key={step.label} className="relative flex lg:flex-col">
              {!last ? (
                <>
                  <span aria-hidden="true" className="absolute bottom-0 left-[1.0625rem] top-9 w-px bg-border-strong lg:hidden" />
                  <span aria-hidden="true" className="absolute left-9 right-0 top-[1.0625rem] hidden h-px bg-border-strong lg:block" />
                </>
              ) : null}
              <span
                aria-hidden="true"
                className={cn(
                  "relative z-10 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                  step.kind === "human"
                    ? "border-human-text bg-human-text text-bg"
                    : step.kind === "output"
                      ? "border-fg bg-fg text-bg"
                      : "border-border-strong bg-surface text-fg-muted",
                )}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className={cn("ml-4 flex-1 pb-6 lg:ml-0 lg:mt-4 lg:pb-0 lg:pr-3", last && "pb-0")}>
                <div className={cn("rounded-lg border p-3.5", NODE_CLASSES[step.kind])}>
                  <span className={cn("block text-[0.6875rem] font-semibold uppercase tracking-[0.08em]", KIND_TEXT[step.kind])}>
                    <span className="sr-only">Step {index + 1}, </span>
                    {STEP_KIND_LABEL[step.kind]}
                  </span>
                  <span className="mt-1.5 block font-display text-[0.9375rem] font-semibold leading-snug text-fg">{step.label}</span>
                  <span className="mt-1.5 block text-sm leading-relaxed text-fg-muted">{step.detail}</span>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
