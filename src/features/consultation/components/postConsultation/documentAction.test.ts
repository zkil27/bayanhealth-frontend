import { describe, expect, it } from "vitest";

import { primaryDocumentAction, type DocumentActionInput } from "./documentAction";

function input(patch: Partial<DocumentActionInput> = {}): DocumentActionInput {
  return {
    editing: false,
    lifecycleStatus: "generated",
    stale: false,
    patientReadable: true,
    hasNext: true,
    canRegenerate: true,
    ...patch,
  };
}

describe("primaryDocumentAction", () => {
  it("saves while editing, whatever the status", () => {
    expect(primaryDocumentAction(input({ editing: true }))).toBe("save");
    expect(primaryDocumentAction(input({ editing: true, lifecycleStatus: "finalized" }))).toBe("save");
  });

  it("asks to review and sign a current draft", () => {
    expect(primaryDocumentAction(input())).toBe("sign");
  });

  it("holds to release a signed patient-facing document", () => {
    expect(primaryDocumentAction(input({ lifecycleStatus: "finalized" }))).toBe("release");
  });

  it("moves on from a signed records-only document (Plan, Final ICD)", () => {
    expect(primaryDocumentAction(input({ lifecycleStatus: "finalized", patientReadable: false }))).toBe("next");
    expect(
      primaryDocumentAction(input({ lifecycleStatus: "finalized", patientReadable: false, hasNext: false })),
    ).toBe("none");
  });

  it("moves on from a released document", () => {
    expect(primaryDocumentAction(input({ lifecycleStatus: "released" }))).toBe("next");
    expect(primaryDocumentAction(input({ lifecycleStatus: "released", hasNext: false }))).toBe("none");
  });

  it("offers a redraft for an out-of-date document, and nothing when that is not allowed", () => {
    expect(primaryDocumentAction(input({ stale: true }))).toBe("redraft");
    expect(primaryDocumentAction(input({ lifecycleStatus: "finalized", stale: true }))).toBe("redraft");
    expect(primaryDocumentAction(input({ stale: true, canRegenerate: false }))).toBe("none");
  });
});
