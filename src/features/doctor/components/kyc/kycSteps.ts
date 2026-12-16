/**
 * The credentials page as three steps (doctor Base pass, 2026-12-14): upload a
 * license, submit it, wait for an admin. Pure, and derived only from what the
 * page already reads (verification status and uploaded documents), so it adds
 * no state and cannot disagree with the submit button's own `canSubmit`.
 */
import type { DoctorKycDocument, KycVerificationStatus } from "../../lib/api/kyc";

export type KycStepId = "upload" | "submit" | "review";
export type KycStepState = "done" | "current" | "upcoming" | "blocked";

export interface KycStep {
  id: KycStepId;
  label: string;
  state: KycStepState;
}

export function kycSteps(
  status: KycVerificationStatus,
  documents: readonly Pick<DoctorKycDocument, "documentType">[],
): KycStep[] {
  const hasLicense = documents.some((d) => d.documentType === "professional_license");
  const submitted = status === "pending" || status === "approved";

  const upload: KycStepState = hasLicense || submitted ? "done" : "current";
  const submit: KycStepState = submitted ? "done" : hasLicense ? "current" : "upcoming";
  const review: KycStepState =
    status === "approved"
      ? "done"
      : status === "pending"
        ? "current"
        : status === "rejected"
          ? "blocked"
          : "upcoming";

  return [
    { id: "upload", label: "Upload license", state: upload },
    { id: "submit", label: "Submit for review", state: submit },
    { id: "review", label: status === "rejected" ? "Changes needed" : "Admin approval", state: review },
  ];
}
