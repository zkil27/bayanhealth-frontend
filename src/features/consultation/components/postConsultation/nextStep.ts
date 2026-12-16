/**
 * What the post-consult dock says and offers, as a pure function (doctor Base
 * pass, 2026-12-14). Extracted unchanged from `NextStepBar`'s branch table, so
 * every state keeps its copy; `NextStepBar` only renders the result.
 *
 * Exactly one action at most. `FinishDocumentationControl` is added by the
 * caller and is not part of this table.
 */

export type NextStepTone = "neutral" | "attention" | "success" | "danger";

export type NextStepActionKind =
  | "notice" // scroll to / show the lock notice
  | "view-assess" // phone: go to the Assess screen
  | "confirm" // confirm the assessment
  | "go-assessment" // desktop: open and focus the Assessment section
  | "view-deliver" // phone: go to the Deliver screen
  | "document"; // open a document

export interface NextStepAction {
  kind: NextStepActionKind;
  label: string;
  variant: "primary" | "outline";
  /** Show a forward arrow after the label. */
  arrow: boolean;
  /** For `document`. */
  documentType?: string;
}

export interface NextStep {
  /** Which branch matched (stable id, for tests and data attributes). */
  state:
    | "safety-lock"
    | "phone-review"
    | "phone-assess"
    | "unconfirmed"
    | "on-hold"
    | "phone-confirmed"
    | "next-document"
    | "no-documents"
    | "all-done";
  tone: NextStepTone;
  label: string;
  line: string;
  action: NextStepAction | null;
}

export interface NextStepInput {
  confirmed: boolean;
  held: boolean;
  safetyLock: boolean;
  isPhone: boolean;
  phoneView: "review" | "assess" | "deliver";
  progress: { done: number; started: number; next?: { outputType: string; verb: string } | null };
  guidance?: { instruction?: string; heading?: string } | null;
  /** Display labels per output type, e.g. `{ plan: "Plan" }`. */
  outputLabels: Record<string, string>;
}

export function deriveNextStep(input: NextStepInput): NextStep {
  const { confirmed, held, safetyLock, isPhone, phoneView, progress, guidance, outputLabels } = input;

  if (safetyLock) {
    return {
      state: "safety-lock",
      tone: "danger",
      label: "Red flag",
      line: guidance?.instruction ?? "Review the safety finding before drafting.",
      action: { kind: "notice", label: "Review finding", variant: "outline", arrow: false },
    };
  }
  if (!confirmed && isPhone && phoneView === "review") {
    return {
      state: "phone-review",
      tone: "neutral",
      label: "Step 1 of 3",
      line: "Read the intake and add your notes. They save as you go.",
      action: { kind: "view-assess", label: "Write assessment", variant: "primary", arrow: true },
    };
  }
  if (!confirmed && isPhone) {
    return {
      state: "phone-assess",
      tone: "neutral",
      label: "Step 2 of 3",
      line: "Nothing is drafted until you confirm.",
      action: { kind: "confirm", label: "Confirm assessment", variant: "primary", arrow: false },
    };
  }
  if (!confirmed) {
    return {
      state: "unconfirmed",
      tone: "neutral",
      label: "Next",
      line: "Confirm your diagnosis and its ICD-10 code in Assessment.",
      action: { kind: "go-assessment", label: "Go to Assessment", variant: "primary", arrow: true },
    };
  }
  if (held) {
    return {
      state: "on-hold",
      tone: "attention",
      label: "On hold",
      line: `${guidance?.heading ?? "Drafting is on hold."} You can still write documents yourself.`,
      action: { kind: "notice", label: "See why", variant: "outline", arrow: false },
    };
  }
  if (isPhone && phoneView !== "deliver") {
    return {
      state: "phone-confirmed",
      tone: "success",
      label: "Confirmed",
      line: "Your assessment is saved. Documents are next.",
      action: { kind: "view-deliver", label: "Go to documents", variant: "primary", arrow: true },
    };
  }
  if (progress.next) {
    const label = outputLabels[progress.next.outputType] ?? progress.next.outputType;
    return {
      state: "next-document",
      tone: "neutral",
      label: `${progress.done} of ${progress.started} done`,
      line: `Next: ${progress.next.verb.toLowerCase()} the ${label.toLowerCase()}.`,
      action: {
        kind: "document",
        label: `${progress.next.verb} ${label.toLowerCase()}`,
        variant: "primary",
        arrow: true,
        documentType: progress.next.outputType,
      },
    };
  }
  if (progress.started === 0) {
    return {
      state: "no-documents",
      tone: "neutral",
      label: "Next",
      line: "Start the documents this patient needs.",
      action: { kind: "document", label: "Start with the plan", variant: "primary", arrow: true, documentType: "plan" },
    };
  }
  return {
    state: "all-done",
    tone: "success",
    label: "All documents done",
    line: `Every document you started is finished (${progress.done} of ${progress.started}).`,
    action: null,
  };
}
