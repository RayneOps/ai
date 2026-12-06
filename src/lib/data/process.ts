export interface ProcessStage {
  id: string;
  number: string;
  title: string;
  summary: string;
  activities: string[];
  youProvide: string;
  youReceive: string;
  decision: string;
}

/** The single engagement process used for every build, integration and managed-system engagement. Each stage ends with a client decision. */
export const PROCESS: ProcessStage[] = [
  {
    id: "discovery",
    number: "01",
    title: "Discovery",
    summary: "We learn how the work is done today, who is involved, and where time or quality is lost.",
    activities: ["A short conversation about the process and its goals", "A first look at the tools and data involved", "An early view on whether we are the right fit"],
    youProvide: "Someone who knows the process well, and an hour or two of their time.",
    youReceive: "A plain-language summary of the opportunity, or an honest view that this is not the right answer.",
    decision: "Whether an assessment is worth doing.",
  },
  {
    id: "workflow-assessment",
    number: "02",
    title: "Workflow assessment",
    summary: "We map the process step by step and identify which steps can be automated, which need judgement, and which should stay as they are.",
    activities: ["Step-by-step process map", "Review of tools, data quality and access", "Risks, constraints and approval points identified"],
    youProvide: "Example cases, sample documents or records, and read access where appropriate.",
    youReceive: "A written assessment with prioritized findings and proposed human checkpoints.",
    decision: "Which findings to act on first.",
  },
  {
    id: "solution-design",
    number: "03",
    title: "Solution design",
    summary: "We agree the scope of a first version, how it will be measured, and what it will deliberately not do.",
    activities: ["Scope, success measures and exclusions", "Architecture and tool choices", "Estimated running costs and a written proposal"],
    youProvide: "Decisions on scope, approval rules and acceptable providers.",
    youReceive: "A written proposal with scope, approach, timeline estimate and pricing.",
    decision: "Approve, change or decline the scope before any build work begins.",
  },
  {
    id: "implementation",
    number: "04",
    title: "Implementation",
    summary: "We build in your tools and accounts, in small increments, so you can see progress and adjust early.",
    activities: ["Incremental build with regular reviews", "Integrations configured with least-privilege access", "Logging and alerting included from the start"],
    youProvide: "Access to the systems in scope, and feedback at each review.",
    youReceive: "Working increments you can try, rather than a single reveal at the end.",
    decision: "Sign off each component as it is completed.",
  },
  {
    id: "testing-validation",
    number: "05",
    title: "Testing and validation",
    summary: "We test on real examples against the agreed criteria before anything runs unattended, and record the known limits.",
    activities: ["Testing against representative cases", "Approval rules and failure handling checked", "Accuracy and limitations documented"],
    youProvide: "Representative test cases and someone to review results.",
    youReceive: "A record of what was tested, what passed, and where human review remains necessary.",
    decision: "Accept the system for use, or list what is outstanding.",
  },
  {
    id: "handover-support-operations",
    number: "06",
    title: "Handover, support or ongoing operations",
    summary: "You receive documentation and training. From there your team runs the system, with agreed support, or RayneOps operates agreed parts of it.",
    activities: ["Operating guide and technical documentation", "Training for the people who use and oversee it", "Written support terms or a managed operations scope"],
    youProvide: "The people who will own the system day to day.",
    youReceive: "A system your team understands, with a clear owner and support arrangement.",
    decision: "Whether, and how, to continue working together.",
  },
];

export const CLIENT_RESPONSIBILITIES = [
  "A named person who can make decisions and approve what is sent",
  "Access to the tools in scope, in accounts you own",
  "A clear offer or process, and honest information about what has been tried",
  "Responsibility for compliance with the laws that apply to your data and your customers",
];

export const OUR_RESPONSIBILITIES = [
  "A written scope before any build work starts",
  "Measures agreed in advance and reported as measured",
  "Least-privilege access, with credentials held outside the code",
  "Documentation your team can use after the engagement",
];

export const WE_WILL_NOT = [
  "Promise a number of hours saved, leads, revenue or savings",
  "Let an AI system act in your name outside the approval rules you set",
  "Use data sources you have not approved",
  "Lock your systems into accounts we own",
];

export const OVERSIGHT_PRINCIPLES = [
  { title: "People approve what matters", detail: "Actions that send, commit, pay or delete wait for a named person unless you decide otherwise." },
  { title: "Uncertainty goes to a person", detail: "When confidence is low, the workflow hands over with the context gathered so far, instead of guessing." },
  { title: "Everything is logged", detail: "Inputs, decisions and actions are recorded so you can see what happened and why." },
  { title: "Access is limited", detail: "Each workflow gets only the permissions it needs, using credentials held outside the code." },
];
