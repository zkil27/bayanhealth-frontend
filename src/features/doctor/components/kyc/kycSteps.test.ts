import { describe, expect, it } from "vitest";

import { kycSteps } from "./kycSteps";

const license = [{ documentType: "professional_license" as const }];
const states = (s: ReturnType<typeof kycSteps>) => s.map((step) => step.state);

describe("kycSteps", () => {
  it("starts on the upload step", () => {
    expect(states(kycSteps("draft", []))).toEqual(["current", "upcoming", "upcoming"]);
  });

  it("moves to submit once a license is uploaded", () => {
    expect(states(kycSteps("draft", license))).toEqual(["done", "current", "upcoming"]);
  });

  it("does not count a supporting document as the license", () => {
    expect(states(kycSteps("draft", [{ documentType: "supporting_document" as const }]))).toEqual([
      "current",
      "upcoming",
      "upcoming",
    ]);
  });

  it("waits on the admin while pending", () => {
    expect(states(kycSteps("pending", license))).toEqual(["done", "done", "current"]);
  });

  it("is complete when approved", () => {
    expect(states(kycSteps("approved", license))).toEqual(["done", "done", "done"]);
  });

  it("asks for changes when rejected, with the license still on file", () => {
    const steps = kycSteps("rejected", license);
    expect(states(steps)).toEqual(["done", "current", "blocked"]);
    expect(steps[2].label).toBe("Changes needed");
  });
});
