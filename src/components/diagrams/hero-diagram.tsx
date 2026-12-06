import { STEP_KIND_LABEL } from "@/components/diagrams/workflow-diagram";
import type { StepKind, WorkflowStep } from "@/lib/data/workflows";

/** The same six-step structure as the example workflows. Original SVG, no product UI. */
export const HERO_STEPS: WorkflowStep[] = [
  { kind: "trigger", label: "Request arrives", detail: "An enquiry, document or lead" },
  { kind: "system", label: "Details captured", detail: "Recorded in one place" },
  { kind: "ai", label: "Classified", detail: "Topic and urgency" },
  { kind: "ai", label: "Response drafted", detail: "From approved content" },
  { kind: "human", label: "Reviewed", detail: "A person approves or edits" },
  { kind: "output", label: "Completed", detail: "Logged and followed up" },
];

const NODE_WIDTH = 204;
const NODE_HEIGHT = 124;
const COLUMNS = [12, 258, 504];
const ROWS = [24, 212];

const NODE_TONE: Record<StepKind, string> = {
  trigger: "fill-surface stroke-border-strong",
  system: "fill-surface stroke-border-strong",
  ai: "fill-accent-soft stroke-accent",
  human: "fill-human-soft stroke-human",
  output: "fill-fg stroke-fg",
};

const KIND_TONE: Record<StepKind, string> = {
  trigger: "fill-fg-muted",
  system: "fill-fg-muted",
  ai: "fill-accent-text",
  human: "fill-human-text",
  output: "fill-bg",
};

function stepNumber(index: number) {
  return String(index + 1).padStart(2, "0");
}

const DESCRIPTION = HERO_STEPS.map((step, index) => `Step ${index + 1}, ${STEP_KIND_LABEL[step.kind]}: ${step.label}. ${step.detail}.`).join(" ");

/** Connectors draw in once; under reduced motion the finished diagram is shown immediately. */
export function HeroDiagram({ className }: { className?: string }) {
  const midTop = ROWS[0] + NODE_HEIGHT / 2;
  const midBottom = ROWS[1] + NODE_HEIGHT / 2;
  return (
    <svg viewBox="0 0 720 360" className={className} role="img" aria-labelledby="hero-diagram-title hero-diagram-desc">
      <title id="hero-diagram-title">Illustrative six-step automation workflow</title>
      <desc id="hero-diagram-desc">{DESCRIPTION}</desc>

      <g fill="none" strokeWidth="1.5" className="stroke-fg-subtle">
        <path pathLength={1} className="draw-path" d={`M216 ${midTop} H258`} />
        <path pathLength={1} className="draw-path" d={`M462 ${midTop} H504`} />
        <path pathLength={1} className="draw-path" d="M606 148 V174 Q606 180 600 180 H120 Q114 180 114 186 V212" />
        <path pathLength={1} className="draw-path stroke-human" strokeWidth="2" d={`M216 ${midBottom} H258`} />
        <path pathLength={1} className="draw-path stroke-human" strokeWidth="2" d={`M462 ${midBottom} H504`} />
      </g>

      {HERO_STEPS.map((step, index) => {
        const x = COLUMNS[index % 3];
        const y = ROWS[index < 3 ? 0 : 1];
        const output = step.kind === "output";
        return (
          <g key={step.label}>
            <rect x={x} y={y} width={NODE_WIDTH} height={NODE_HEIGHT} rx="12" className={NODE_TONE[step.kind]} strokeWidth="1.25" />
            <text x={x + 16} y={y + 30} fontSize="12" fontWeight="600" letterSpacing="0.6" className={KIND_TONE[step.kind]}>
              {stepNumber(index)} · {STEP_KIND_LABEL[step.kind].toUpperCase()}
            </text>
            <text x={x + 16} y={y + 66} fontSize="20" fontWeight="600" className={output ? "fill-bg font-display" : "fill-fg font-display"}>
              {step.label}
            </text>
            <text x={x + 16} y={y + 96} fontSize="14" className={output ? "fill-bg" : "fill-fg-muted"}>
              {step.detail}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

const COMPACT_TONE: Record<StepKind, string> = {
  trigger: "border border-border-strong bg-surface text-fg",
  system: "border border-border-strong bg-surface text-fg",
  ai: "border border-accent-soft-border bg-accent-soft text-fg",
  human: "border border-human-border bg-human-soft text-fg",
  output: "bg-fg text-bg",
};

/** Small-screen version of the hero diagram: the same six steps as a compact list. */
export function HeroDiagramCompact() {
  return (
    <ol className="flex flex-col gap-2" aria-label="Illustrative six-step automation workflow">
      {HERO_STEPS.map((step, index) => (
        <li key={step.label} className="flex items-center gap-3">
          <span aria-hidden="true" className="w-6 text-xs font-semibold text-fg-subtle">
            {stepNumber(index)}
          </span>
          <span className={`rounded-md px-3 py-2 text-sm font-medium ${COMPACT_TONE[step.kind]}`}>
            {STEP_KIND_LABEL[step.kind]}: {step.label}
          </span>
        </li>
      ))}
    </ol>
  );
}
