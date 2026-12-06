import type { ServiceInterest } from "@/lib/data/service-interests";
import type { Workflow } from "@/lib/data/workflows";

export interface Service {
  id: string;
  name: string;
  interest: ServiceInterest;
  /** Plain-language summary, also used in Service structured data. */
  summary: string;
  problem: string;
  builds: string[];
  workflow: Workflow;
  receives: string[];
  oversight: string[];
}

export const SERVICES: Service[] = [
  {
    id: "agentic-ai",
    name: "Agentic AI development",
    interest: "agentic-ai",
    summary:
      "Custom AI agents and assistants that work through defined, multi-step tasks with the tools they are given, grounded in your own knowledge, and that stop for a person before consequential actions.",
    problem:
      "Many jobs are a chain of small steps: find the information, compare it, fill in a template, update a record, tell someone. A general chatbot cannot do this safely, because it has no defined process, no limits on what it may change and no record of what it did.",
    builds: [
      "Custom agents and business-specific copilots with a written scope of what they may and may not do",
      "Multi-step agent workflows with checks between steps",
      "Knowledge-grounded assistants that answer from your documents and show their source",
      "Customer and employee experiences built on those agents",
    ],
    workflow: {
      title: "A defined task through to a reviewable result",
      scenario: "A team member asks an agent to prepare a weekly status summary.",
      steps: [
        { kind: "trigger", label: "Task started", detail: "A permitted user or a schedule starts a defined task." },
        { kind: "system", label: "Scope checked", detail: "The agent confirms the task is within its allowed actions." },
        { kind: "ai", label: "Information gathered", detail: "Relevant data is collected from approved sources only." },
        { kind: "ai", label: "Result prepared", detail: "A draft summary or set of proposed actions is produced." },
        { kind: "human", label: "Reviewed", detail: "A person approves, edits or rejects the result." },
        { kind: "output", label: "Completed and logged", detail: "Approved actions are carried out and every step is recorded." },
      ],
    },
    receives: [
      "A written process definition and agent scope",
      "Tool access limited to what the process needs",
      "Activity logs showing inputs, steps and outputs",
      "A record of what was tested and where review remains necessary",
    ],
    oversight: [
      "Actions that send, delete, pay or commit wait for approval unless you decide otherwise.",
      "Uncertain or out-of-scope situations go to a person with the information gathered so far.",
    ],
  },
  {
    id: "business-automation",
    name: "Business process automation",
    interest: "business-automation",
    summary:
      "Automation of repetitive, document-heavy and cross-tool work, with approval and escalation steps designed in, so routine administration stops consuming skilled time.",
    problem:
      "Enquiries, forms, approvals and records move between people and tools by copy and paste. Work waits in inboxes, details are typed twice and errors are found late. Most of this follows rules that can be written down.",
    builds: [
      "Workflow analysis, then automation of the repetitive steps that qualify",
      "Document processing and information extraction, with a review queue for anything uncertain",
      "Cross-platform workflow integration between the tools you already use",
      "Human approval and escalation workflows",
    ],
    workflow: {
      title: "An incoming request routed with context attached",
      scenario: "A customer enquiry arrives by email or web form.",
      steps: [
        { kind: "trigger", label: "Enquiry arrives", detail: "An email or form submission is received." },
        { kind: "system", label: "Details captured", detail: "Sender, subject and content are recorded in one place." },
        { kind: "ai", label: "Classified", detail: "Topic and urgency are identified." },
        { kind: "ai", label: "Reply drafted", detail: "A response is drafted from approved content only." },
        { kind: "human", label: "Reviewed", detail: "A person approves, edits or takes over the reply." },
        { kind: "output", label: "Sent and logged", detail: "The reply is sent and the conversation is recorded." },
      ],
    },
    receives: [
      "A process map with automation points and human checkpoints marked",
      "Working workflows in your existing tools, in accounts you own",
      "Written operating guides",
      "Training for the people who use and oversee each workflow",
    ],
    oversight: [
      "Approvals stay with the people responsible for them.",
      "Anything the system is unsure about goes to a review queue rather than being guessed.",
    ],
  },
  {
    id: "ai-integration",
    name: "AI integration and engineering",
    interest: "ai-integration",
    summary:
      "AI added to the software you already run, through clean API integrations, knowledge-base and retrieval systems, and model access routed through a central gateway.",
    problem:
      "Most businesses run on several tools chosen at different times. Adding AI to them safely means managing model access, credentials, data boundaries and failure handling, none of which a quick prototype includes.",
    builds: [
      "AI features integrated into existing software and internal tools",
      "API and system integrations with error handling and alerts",
      "Knowledge-base and retrieval systems with access rules",
      "Model access through a central gateway, so provider keys never sit in your application or reach a browser",
    ],
    workflow: {
      title: "A model request passing through the gateway",
      scenario: "An application asks a model to answer a question from a knowledge base.",
      steps: [
        { kind: "trigger", label: "Request made", detail: "The application sends a question with its own credential." },
        { kind: "system", label: "Context retrieved", detail: "Relevant passages are fetched from the approved knowledge base." },
        { kind: "system", label: "Gateway applied", detail: "The gateway checks the key, the allowed model and the usage limits." },
        { kind: "ai", label: "Answer generated", detail: "The model answers from the supplied passages and cites them." },
        { kind: "human", label: "Gaps reviewed", detail: "Questions the knowledge base could not answer are queued for a person." },
        { kind: "output", label: "Answer returned", detail: "The answer, its sources and the usage are logged." },
      ],
    },
    receives: [
      "Working integrations with documented data flows",
      "Credentials held outside the code, with least-privilege access",
      "Monitoring and alerts with a named owner",
      "Technical documentation for your developers",
    ],
    oversight: [
      "Conflicting or failed transfers raise an alert instead of failing silently.",
      "When the knowledge base has no answer, the system says so instead of guessing.",
    ],
  },
  {
    id: "ai-support",
    name: "AI systems maintenance and support",
    interest: "ai-support",
    summary:
      "Monitoring, tuning and support for AI systems after launch, so they stay accurate, reliable and affordable as your business and the underlying models change.",
    problem:
      "An AI system is not finished at deployment. Knowledge goes out of date, models change, integrations break and quality drifts. Without an owner, the first sign of trouble is usually a complaint.",
    builds: [
      "Monitoring of reliability, cost and answer quality",
      "Agent and workflow optimization based on what the logs show",
      "Knowledge-base updates and integration maintenance",
      "Ongoing technical support under written terms",
    ],
    workflow: {
      title: "A quality problem found and fixed",
      scenario: "Reviewers notice a recurring wrong answer.",
      steps: [
        { kind: "trigger", label: "Issue flagged", detail: "A reviewer or an alert reports a wrong or failed response." },
        { kind: "system", label: "Evidence gathered", detail: "The conversation, sources and settings involved are pulled from the logs." },
        { kind: "ai", label: "Cause proposed", detail: "Likely causes, such as outdated knowledge or a unclear instruction, are listed." },
        { kind: "human", label: "Fix approved", detail: "An engineer and the business owner agree the change." },
        { kind: "output", label: "Fix released and checked", detail: "The change is released, re-tested on the original case and recorded." },
      ],
    },
    receives: [
      "Written support terms and response expectations",
      "Regular reporting on usage, cost and quality, as measured",
      "A change record for every adjustment",
      "A named contact for incidents",
    ],
    oversight: [
      "Changes to behaviour are tested on the original problem case before release.",
      "You see what changed, when and why.",
    ],
  },
];

export const SERVICES_FAQ = [
  {
    question: "What is the difference between automation and an AI agent?",
    answer:
      "Automation follows fixed rules and is the right choice when the rules are clear. An agent uses an AI model to decide the next step of a defined task within limits you set. It helps when the input varies, such as free-text messages or documents. We use plain automation wherever it is enough.",
  },
  {
    question: "Can the AI act without a person approving?",
    answer: "Only where you decide it should, and only after testing. Actions that send, delete, pay or commit wait for approval by default.",
  },
  {
    question: "Which AI models do you use?",
    answer:
      "Model access goes through a central gateway, so the choice of model is a configuration decision and not something built into your application. We recommend a model per task and tell you the running cost before you commit.",
  },
  {
    question: "Who owns what you build?",
    answer: "We build in accounts your business owns wherever possible, and ownership is set out in the written project agreement.",
  },
  {
    question: "How is pricing decided?",
    answer: "Each engagement is scoped after discovery. You receive a written proposal with scope, timeline and pricing before any build begins.",
  },
];
