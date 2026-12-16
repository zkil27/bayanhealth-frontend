/**
 * Pure rules for the phone Patient sheet (doctor Base pass, 2026-12-14).
 * Kept JSX-free so node tests can import them.
 */

export type PatientContextTab = "intake" | "history" | "conversation";

/**
 * Which tab the Patient sheet opens on.
 *
 * - An unsaved chart draft wins: the doctor most likely came back to save it,
 *   and the button carries the same dot.
 * - Otherwise the intake, which is what a doctor reaches for mid-note.
 * - With no intake on file, the chart is the only patient context there is.
 */
export function defaultPatientTab(hasHistoryDraft: boolean, hasIntake: boolean): PatientContextTab {
  if (hasHistoryDraft) return "history";
  if (hasIntake) return "intake";
  return "history";
}
