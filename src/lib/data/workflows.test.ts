import { describe, expect, it } from "vitest";

import { HERO_STEPS } from "@/components/diagrams/hero-diagram";
import { SERVICES } from "@/lib/data/services";
import { SOLUTIONS } from "@/lib/data/solutions";

const STRUCTURE = ["trigger", "system", "ai", "ai", "human", "output"];

describe("the homepage workflows share one six-step structure", () => {
  it.each([
    ["hero diagram", HERO_STEPS],
    ["enquiry example", SERVICES.find((service) => service.id === "business-automation")!.workflow.steps],
    ["hotel example", SOLUTIONS.find((solution) => solution.slug === "hotel-receptionist")!.workflow.steps],
  ])("%s", (_name, steps) => {
    expect(steps.map((step) => step.kind)).toEqual(STRUCTURE);
    for (const step of steps) {
      expect(step.label.length).toBeGreaterThan(3);
      expect(step.detail.length).toBeGreaterThan(5);
    }
  });
});
