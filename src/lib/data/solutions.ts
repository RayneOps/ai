import type { ServiceInterest } from "@/lib/data/service-interests";
import type { Workflow } from "@/lib/data/workflows";

export interface Solution {
  slug: string;
  number: string;
  name: string;
  short: string;
  interest: ServiceInterest;
  /** One-sentence description, also used for metadata. */
  summary: string;
  forWhom: string;
  problems: string[];
  covers: string[];
  workflow: Workflow;
  foundation: string[];
  oversight: string[];
  adapt: string[];
}

/** Honest status line shown on every solution. It must stay true to the state of the applications. */
export const SOLUTION_STATUS =
  "Demonstration solution. It shows the approach and is the starting point for a custom build. It is not a finished product you subscribe to, and there is no public live demo yet. We can walk you through it on request.";

export const SOLUTIONS: Solution[] = [
  {
    slug: "business-operations-assistant",
    number: "01",
    name: "AI Business Operations Assistant",
    short: "A workspace where staff ask questions of company knowledge and turn requests into tracked tasks.",
    interest: "solution-walkthrough",
    summary:
      "An AI-assisted workspace for managing internal operations: business knowledge, requests and tasks, with a person approving what matters and every action recorded.",
    forWhom: "Small and medium-sized businesses and professional service firms whose operating knowledge lives in documents, inboxes and people's heads.",
    problems: [
      "The same internal questions are asked and answered repeatedly",
      "Requests arrive by message and are lost or chased by hand",
      "Policies and procedures exist, but finding the right one takes too long",
      "No one can easily see what is outstanding or who owns it",
    ],
    covers: [
      "Business knowledge management, with answers that cite the source document",
      "AI-assisted operational help for staff",
      "Request intake and task management",
      "Workflow support with approval steps",
      "Human oversight and an activity record",
    ],
    workflow: {
      title: "An internal request turned into a tracked task",
      scenario: "A staff member asks for access to a system.",
      steps: [
        { kind: "trigger", label: "Request raised", detail: "A staff member describes what they need in plain language." },
        { kind: "ai", label: "Understood", detail: "The assistant identifies the request type and checks the relevant policy." },
        { kind: "ai", label: "Task drafted", detail: "A task is drafted with the policy passage attached." },
        { kind: "human", label: "Approved", detail: "The responsible person approves, edits or declines." },
        { kind: "output", label: "Tracked to completion", detail: "The task is assigned, followed up and recorded." },
      ],
    },
    foundation: ["Workspaces and users", "Knowledge base and documents", "Conversations", "Requests and tasks", "Audit log of operational activity"],
    oversight: [
      "Answers come from your approved knowledge and show their source. When there is no answer, the assistant says so.",
      "Requests that commit people or money wait for a named approver.",
    ],
    adapt: ["Your policies, documents and terminology", "Your approval rules and roles", "Connections to your calendar, email or CRM"],
  },
  {
    slug: "hotel-receptionist",
    number: "02",
    name: "AI Hotel Receptionist",
    short: "A guest-facing assistant that answers from the hotel's own information and hands over to staff.",
    interest: "solution-walkthrough",
    summary:
      "A conversational assistant for guests, backed by a staff dashboard: hotel knowledge, enquiries, service requests and a clear handover to the team.",
    forWhom: "Hotels, guest houses and hospitality operators where front-desk staff spend much of the day answering the same questions.",
    problems: [
      "Guests ask the same questions about hours, policies and facilities at all hours",
      "Service requests are taken verbally and forgotten",
      "Enquiries go unanswered outside staffed hours",
      "Staff cannot see what guests have already been told",
    ],
    covers: [
      "Guest-facing conversational assistance",
      "Hotel information and FAQ management by staff",
      "Reservation and enquiry workflows",
      "Guest service requests routed to the right team",
      "A staff dashboard with escalation and reporting",
    ],
    workflow: {
      title: "A guest request handled, with staff in the loop",
      scenario: "A guest asks for extra towels and a late checkout.",
      steps: [
        { kind: "trigger", label: "Guest message", detail: "The guest writes in the chat in everyday language." },
        { kind: "system", label: "Conversation recorded", detail: "The message is saved against the guest and the room." },
        { kind: "ai", label: "Understood", detail: "The assistant separates the towel request from the late-checkout question." },
        { kind: "ai", label: "Reply drafted", detail: "It answers from the hotel's own policies and logs the towel request." },
        { kind: "human", label: "Staff decision", detail: "Late checkout depends on availability, so it goes to the front desk." },
        { kind: "output", label: "Guest informed", detail: "The guest is told what was arranged and what awaits a decision." },
      ],
    },
    foundation: ["Hotels and hotel workspaces", "Staff and roles", "Guests and conversations", "Knowledge and FAQs", "Reservations, enquiries and service requests", "Reporting"],
    oversight: [
      "The assistant answers only from the hotel's own information and does not invent policies or prices.",
      "Anything involving a booking change, payment or complaint goes to staff.",
    ],
    adapt: ["Your hotel's policies, rooms and services", "Your reservation system, where it offers an integration", "Your languages and house style"],
  },
  {
    slug: "real-estate-sales-agent",
    number: "03",
    name: "AI Real Estate Sales Agent",
    short: "An assistant that engages property enquiries, qualifies them and hands warm leads to the sales team.",
    interest: "solution-walkthrough",
    summary:
      "A property engagement and lead-management assistant: listing knowledge, enquiry handling, lead qualification, viewing requests and a pipeline the sales team works from.",
    forWhom: "Estate agencies and property businesses that receive more enquiries than agents can answer promptly.",
    problems: [
      "Enquiries arrive from several channels and wait for an agent",
      "Agents spend time on prospects who are not yet ready",
      "Follow-up after a viewing depends on memory",
      "It is hard to see which listings and sources produce real interest",
    ],
    covers: [
      "Property knowledge and discovery for prospects",
      "Lead capture and qualification",
      "Conversational property assistance",
      "Viewing and enquiry workflows",
      "Sales-team handover and follow-up support",
    ],
    workflow: {
      title: "A property enquiry qualified and handed over",
      scenario: "A prospect asks about a three-bedroom listing.",
      steps: [
        { kind: "trigger", label: "Enquiry received", detail: "A prospect asks about a listing on the website or by message." },
        { kind: "ai", label: "Questions answered", detail: "The assistant answers from the listing's recorded details." },
        { kind: "ai", label: "Needs captured", detail: "Timing, property type and preferences are gathered conversationally." },
        { kind: "human", label: "Agent takes over", detail: "A qualified lead goes to an agent with the conversation attached." },
        { kind: "output", label: "Viewing arranged", detail: "The viewing is recorded and a follow-up task is created." },
      ],
    },
    foundation: ["Agencies and workspaces", "Staff and agent accounts", "Properties and media references", "Leads, contacts and conversations", "Enquiries, viewings and follow-up tasks", "Sales pipeline"],
    oversight: [
      "Property facts come from the listing record. The assistant does not invent details or negotiate price.",
      "Qualification is a recommendation to the agent, not a decision about the prospect.",
    ],
    adapt: ["Your listings feed and CRM", "Your qualification questions and pipeline stages", "Your branding and channels"],
  },
];

export function getSolution(slug: string): Solution | undefined {
  return SOLUTIONS.find((solution) => solution.slug === slug);
}
