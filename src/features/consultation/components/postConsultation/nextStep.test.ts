import { describe, expect, it } from "vitest";

import { deriveNextStep, type NextStepInput } from "./nextStep";
import { defaultPatientTab } from "./patientContext";

const LABELS = { plan: "Plan", prescription: "Prescription" };

function input(patch: Partial<NextStepInput> = {}): NextStepInput {
  return {
    confirmed: false,
    held: false,
    safetyLock: false,
    isPhone: false,
    phoneView: "review",
    progress: { done: 0, started: 0, next: null },
    guidance: null,
    outputLabels: LABELS,
    ...patch,
  };
}

describe("deriveNextStep", () => {
  it("leads with the safety finding, whatever else is true", () => {
    const step = deriveNextStep(input({ safetyLock: true, confirmed: true, isPhone: true }));
    expect(step.state).toBe("safety-lock");
    expect(step.tone).toBe("danger");
    expect(step.action).toMatchObject({ kind: "notice", label: "Review finding", variant: "outline" });
  });

  it("uses the guidance instruction for the safety line when present", () => {
    const step = deriveNextStep(input({ safetyLock: true, guidance: { instruction: "Acknowledge the red flag." } }));
    expect(step.line).toBe("Acknowledge the red flag.");
  });

  it("phone Review: step 1 of 3, Write assessment", () => {
    const step = deriveNextStep(input({ isPhone: true, phoneView: "review" }));
    expect(step).toMatchObject({ state: "phone-review", label: "Step 1 of 3" });
    expect(step.action).toMatchObject({ kind: "view-assess", label: "Write assessment", variant: "primary" });
  });

  it("phone Assess: step 2 of 3, Confirm assessment", () => {
    const step = deriveNextStep(input({ isPhone: true, phoneView: "assess" }));
    expect(step).toMatchObject({ state: "phone-assess", label: "Step 2 of 3" });
    expect(step.action?.kind).toBe("confirm");
  });

  it("phone Deliver before confirmation still asks to confirm (Deliver redirects to Assess)", () => {
    expect(deriveNextStep(input({ isPhone: true, phoneView: "deliver" })).state).toBe("phone-assess");
  });

  it("desktop, not confirmed: Go to Assessment", () => {
    const step = deriveNextStep(input());
    expect(step.state).toBe("unconfirmed");
    expect(step.action).toMatchObject({ kind: "go-assessment", label: "Go to Assessment" });
  });

  it("held after confirmation: On hold, See why", () => {
    const step = deriveNextStep(input({ confirmed: true, held: true, guidance: { heading: "Drafting is paused." } }));
    expect(step).toMatchObject({ state: "on-hold", tone: "attention" });
    expect(step.line).toBe("Drafting is paused. You can still write documents yourself.");
    expect(step.action).toMatchObject({ kind: "notice", label: "See why" });
  });

  it("phone, confirmed, not on Deliver: Go to documents", () => {
    const step = deriveNextStep(input({ confirmed: true, isPhone: true, phoneView: "assess" }));
    expect(step).toMatchObject({ state: "phone-confirmed", tone: "success" });
    expect(step.action?.kind).toBe("view-deliver");
  });

  it("next document: names the verb and the document", () => {
    const step = deriveNextStep(
      input({
        confirmed: true,
        progress: { done: 1, started: 3, next: { outputType: "prescription", verb: "Review" } },
      }),
    );
    expect(step).toMatchObject({ state: "next-document", label: "1 of 3 done", line: "Next: review the prescription." });
    expect(step.action).toMatchObject({ kind: "document", label: "Review prescription", documentType: "prescription" });
  });

  it("nothing started: Start with the plan", () => {
    const step = deriveNextStep(input({ confirmed: true, isPhone: true, phoneView: "deliver" }));
    expect(step.state).toBe("no-documents");
    expect(step.action).toMatchObject({ kind: "document", documentType: "plan" });
  });

  it("all done: no action, Finish takes over", () => {
    const step = deriveNextStep(input({ confirmed: true, progress: { done: 2, started: 2, next: null } }));
    expect(step).toMatchObject({ state: "all-done", tone: "success", label: "All documents done", action: null });
  });
});

describe("defaultPatientTab", () => {
  it("opens History when a chart draft is unsaved", () => {
    expect(defaultPatientTab(true, true)).toBe("history");
  });
  it("opens the intake otherwise", () => {
    expect(defaultPatientTab(false, true)).toBe("intake");
  });
  it("falls back to History when there is no intake", () => {
    expect(defaultPatientTab(false, false)).toBe("history");
  });
});
