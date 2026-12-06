export type StepKind = "trigger" | "ai" | "system" | "human" | "output";

export interface WorkflowStep {
  kind: StepKind;
  label: string;
  detail: string;
}

/** An illustrative workflow. Always presented as an example, never as delivered work or a running product. */
export interface Workflow {
  title: string;
  scenario: string;
  steps: WorkflowStep[];
}
