/**
 * The one primary action an open document offers (doctor Base pass,
 * 2026-12-14). Pure, so the "one main action per document" rule is tested.
 * Everything else the card can do is secondary (a quiet row, or More).
 */

export type DocumentPrimaryAction =
  | "save" // editing: save changes
  | "sign" // a draft: review and sign
  | "release" // signed and patient-facing: hold to release
  | "next" // nothing left on this one: open the next document
  | "redraft" // out of date: draft it again
  | "none";

export interface DocumentActionInput {
  editing: boolean;
  lifecycleStatus: string;
  stale: boolean;
  /** Patient-facing documents are released; Plan and Final ICD never are. */
  patientReadable: boolean;
  hasNext: boolean;
  canRegenerate: boolean;
}

export function primaryDocumentAction(input: DocumentActionInput): DocumentPrimaryAction {
  if (input.editing) return "save";
  if (input.lifecycleStatus === "generated" && !input.stale) return "sign";
  if (input.lifecycleStatus === "finalized" && !input.stale) {
    if (input.patientReadable) return "release";
    return input.hasNext ? "next" : "none";
  }
  if (input.lifecycleStatus === "released") return input.hasNext ? "next" : "none";
  if (input.canRegenerate) return "redraft";
  return "none";
}

/** Label for the primary button (release uses its own hold button copy). */
export const DOCUMENT_ACTION_LABEL: Record<Exclude<DocumentPrimaryAction, "none" | "release">, string> = {
  save: "Save changes",
  sign: "Review & sign",
  next: "Next document",
  redraft: "Draft it again",
};
