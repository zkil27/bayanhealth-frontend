import { describe, expect, it } from "vitest";

import type { CdsProtectedArtifact } from "@/types/cds-contract";

import { provenanceLabel } from "./documentStatus";

function artifact(partial: Partial<CdsProtectedArtifact>): CdsProtectedArtifact {
  return { lifecycleStatus: "generated", physicianEdited: false, ...partial } as CdsProtectedArtifact;
}

describe("provenanceLabel", () => {
  it("asks for a check on an unedited AI draft", () => {
    expect(provenanceLabel(artifact({}))).toBe("AI draft, double-check before signing");
  });

  it("says the draft was edited", () => {
    expect(provenanceLabel(artifact({ physicianEdited: true }))).toBe("AI draft, edited by you");
  });

  it("drops the signing instruction once signed or released", () => {
    expect(provenanceLabel(artifact({ lifecycleStatus: "finalized" }))).toBe("AI draft, signed by you");
    expect(provenanceLabel(artifact({ lifecycleStatus: "released" }))).toBe("AI draft, signed by you");
    expect(provenanceLabel(artifact({ lifecycleStatus: "finalized", physicianEdited: true }))).toBe(
      "AI draft, edited and signed by you",
    );
  });

  it("credits the physician for their own document", () => {
    expect(provenanceLabel(artifact({ source: "physician" } as Partial<CdsProtectedArtifact>))).toBe("Written by you");
  });
});
