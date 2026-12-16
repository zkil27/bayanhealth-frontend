"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useCallback, useRef, useState, type ReactNode } from "react";
import {
  BadgeCheck,
  Check,
  CircleAlert,
  Clock,
  FileText,
  Send,
  ShieldX,
  UploadCloud,
} from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { createIdempotencyKeyManager } from "@/lib/idempotency";
import { useAuthStore } from "@/stores/useAuthStore";

import {
  ALLOWED_KYC_CONTENT_TYPES,
  fetchDoctorKyc,
  isAllowedKycContentType,
  submitDoctorKyc,
  submitKycDocument,
  type DoctorKycBundle,
  type DoctorKycDocument,
  type KycDocumentType,
  type KycVerificationStatus,
} from "../../lib/api/kyc";
import { kycSteps, type KycStep } from "./kycSteps";

const ACCEPT_ATTR = ALLOWED_KYC_CONTENT_TYPES.join(",");

/** A status that allows the doctor to (re)submit for review. */
export function canSubmit(
  status: KycVerificationStatus,
  documents: DoctorKycDocument[],
): boolean {
  const editable = status === "draft" || status === "rejected";
  const hasLicense = documents.some((d) => d.documentType === "professional_license");
  return editable && hasLicense;
}

/** Map a verification status to the pill's label, icon, and token colors. */
export function statusPill(status: KycVerificationStatus): {
  label: string;
  icon: ReactNode;
  className: string;
} {
  switch (status) {
    case "approved":
      return {
        label: "Approved",
        icon: <BadgeCheck className="size-3.5" />,
        className: "bg-(--status-available-bg) text-(--status-available-fg)",
      };
    case "pending":
      return {
        label: "Pending review",
        icon: <Clock className="size-3.5" />,
        className: "bg-(--status-soon-bg) text-(--status-soon-fg)",
      };
    case "rejected":
      return {
        label: "Rejected",
        icon: <ShieldX className="size-3.5" />,
        className: "bg-(--danger-bg) text-(--danger-fg)",
      };
    case "draft":
    default:
      return {
        label: "Draft",
        icon: <FileText className="size-3.5" />,
        className: "bg-(--gray-bg) text-(--gray-fg)",
      };
  }
}

/** Present a byte count as a readable file size, e.g. "1.4 MB". */
function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(1)} ${units[unitIndex]}`;
}

export const cardClass =
  "flex flex-col gap-4 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4 lg:p-5";

export const pillButtonClass =
  "rounded-full bg-(--action-primary) text-(--action-primary-text) shadow-(--shadow-btn-inset) hover:bg-(--action-primary-hover)";

/**
 * Backend-wired doctor KYC submission view (D1/D2-consistent "Verification"
 * layout — Figma DK).
 *
 * Reads `GET /v1/doctors/me/kyc` through {@link AsyncView} (loading / data /
 * error+retry). From the data branch the doctor can:
 * - upload a professional license (and optionally a supporting document) via
 *   the presign -> S3 -> confirm chain ({@link submitKycDocument});
 * - submit the profile for review ({@link submitDoctorKyc}) when the status is
 *   `draft` or `rejected` and at least one professional license is uploaded.
 *
 * All writes carry a reused idempotency key on retry. Write failures surface a
 * defined error and keep the prior state; a successful write refreshes the
 * bundle so the new status/documents are reflected.
 */
export function DoctorKycView() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  // Bumping this nonce re-runs the AsyncView fetcher after a successful write
  // so the profile status + documents reflect the change.
  const [refreshNonce, setRefreshNonce] = useState(0);
  const reload = useCallback(() => setRefreshNonce((n) => n + 1), []);

  const fetcher = useCallback(
    () => fetchDoctorKyc(idToken ?? ""),
    // refreshNonce is intentionally part of identity so a bump refetches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [idToken, refreshNonce],
  );

  return (
    <AsyncView<DoctorKycBundle> fetcher={fetcher} deps={[idToken, refreshNonce]}>
      {(bundle) => (
        <DoctorCredentialsSection idToken={idToken ?? ""} bundle={bundle} onChanged={reload} />
      )}
    </AsyncView>
  );
}

/**
 * The credentials half of the doctor's profile: licence upload, supporting
 * documents, and submission for admin review.
 *
 * Exported because it is now a section of the Profile page rather than a page of
 * its own. It renders no page header — the profile page owns that — so the
 * verification status is stated once, where the doctor is already looking.
 */
export function DoctorCredentialsSection({
  idToken,
  bundle,
  onChanged,
}: {
  idToken: string;
  bundle: DoctorKycBundle;
  onChanged: () => void;
}) {
  const { profile, documents } = bundle;
  const pill = statusPill(profile.verificationStatus);
  const locked = profile.verificationStatus === "pending" || profile.verificationStatus === "approved";

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // One idempotency key per logical submit, reused on retry until it succeeds.
  const submitKeyRef = useRef(createIdempotencyKeyManager());

  const submitEnabled = canSubmit(profile.verificationStatus, documents) && !submitting;

  async function onSubmitForReview() {
    setSubmitError(null);
    setSubmitting(true);
    try {
      await submitDoctorKyc(idToken, submitKeyRef.current.current());
      submitKeyRef.current.reset();
      toast.success("Credentials submitted for admin review.");
      onChanged();
    } catch {
      const err = "Could not submit for review. Please try again.";
      setSubmitError(err);
      toast.error(err);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div data-slot="doctor-kyc" className="flex w-full flex-col gap-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex max-w-2xl flex-col gap-1">
          <h2 className="m-heading-sm text-(--text-heading)">Credentials</h2>
          <p className="m-body-sm text-(--text-muted)">
            Upload your professional license and submit your profile for review.
            You can practice on-demand consultations once an admin approves your
            credentials.
          </p>
        </div>
        <Badge
          data-slot="kyc-status"
          className={cn(
            "gap-1.5 rounded-full border-0 px-3.5 py-1.5 m-label-sm font-bold",
            pill.className,
          )}
        >
          {pill.icon}
          {pill.label}
        </Badge>
      </header>

      <KycStepper steps={kycSteps(profile.verificationStatus, documents)} />

      {profile.verificationStatus === "pending" ? (
        <div
          data-slot="kyc-under-review"
          className="flex justify-center rounded-(--m-radius-md) bg-(--surface-sunken) py-4 dark:bg-(--surface-raised)"
        >
          <Illustration name="doctor/kyc-under-review" size="md" />
        </div>
      ) : null}

      {profile.verificationStatus === "rejected" && profile.rejectionReason ? (
        <p
          role="alert"
          data-slot="kyc-rejection-reason"
          className="flex items-start gap-2 rounded-(--m-radius-md) border border-(--danger-border)/30 bg-(--danger-bg) p-3 m-body-sm text-(--danger-fg)"
        >
          <CircleAlert className="mt-0.5 size-4 shrink-0" />
          <span>
            <span className="font-medium">Rejected: </span>
            {profile.rejectionReason}
          </span>
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <KycDocumentUpload
          idToken={idToken}
          documentType="professional_license"
          title="Professional license"
          description="A clear photo or PDF of your professional license."
          disabled={locked}
          onUploaded={onChanged}
        />

        <KycDocumentUpload
          idToken={idToken}
          documentType="supporting_document"
          title="Supporting document"
          optional
          description="E.g. a board certificate or another government ID."
          disabled={locked}
          onUploaded={onChanged}
        />
      </div>

      <section className={cardClass}>
        <UploadedDocumentsList documents={documents} />

        <div className="flex flex-col gap-3 border-t border-(--border-subtle) pt-4 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col gap-0.5">
            <h2 className="m-label-md font-bold text-(--text-heading)">
              Submit for review
            </h2>
            <p className="m-body-sm text-(--text-muted)">
              {profile.verificationStatus === "pending"
                ? "Your profile is awaiting admin review."
                : profile.verificationStatus === "approved"
                  ? "Your credentials are approved."
                  : canSubmit(profile.verificationStatus, documents)
                    ? "License uploaded — ready to submit. An admin will review it."
                    : "Upload a professional license to enable submission."}
            </p>
          </div>
          <Button
            type="button"
            onClick={onSubmitForReview}
            disabled={!submitEnabled}
            className={cn(pillButtonClass, "h-14 w-full shrink-0 m-label-md font-bold md:h-(--d-control) md:w-auto md:self-center md:px-5 md:m-label-sm")}
          >
            {submitting ? (
              <>
                <Spinner /> Submitting…
              </>
            ) : (
              <>
                <Send className="size-4" /> Submit for review
              </>
            )}
          </Button>
        </div>
        {submitError ? (
          <span role="alert" className="sr-only">
            {submitError}
          </span>
        ) : null}
      </section>
    </div>
  );
}

/**
 * Where the doctor is in the credentials flow. Each step says its state in
 * words (screen-reader text) and with an icon, never by colour alone.
 */
function KycStepper({ steps }: { steps: KycStep[] }) {
  return (
    <ol
      data-slot="kyc-steps"
      aria-label="Credential steps"
      className="grid grid-cols-3 gap-2 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-2"
    >
      {steps.map((step, index) => (
        <li
          key={step.id}
          data-state={step.state}
          aria-current={step.state === "current" ? "step" : undefined}
          className={cn(
            "flex min-h-14 min-w-0 flex-col items-start justify-center gap-1 rounded-(--m-radius-md) px-2.5 py-2 sm:flex-row sm:items-center sm:gap-2",
            step.state === "current" && "bg-(--surface-accent-soft)",
            step.state === "blocked" && "bg-(--danger-bg)",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "flex size-6 shrink-0 items-center justify-center rounded-full m-caption font-bold",
              step.state === "done" && "bg-(--action-primary) text-(--action-primary-text)",
              step.state === "current" && "border-2 border-(--status-available-fg) text-(--status-available-fg)",
              step.state === "upcoming" && "border border-(--border-strong) text-(--text-subtle)",
              step.state === "blocked" && "bg-(--danger-fg) text-(--action-primary-text)",
            )}
          >
            {step.state === "done" ? (
              <Check className="size-3.5" />
            ) : step.state === "blocked" ? (
              <CircleAlert className="size-3.5" />
            ) : (
              index + 1
            )}
          </span>
          <span
            className={cn(
              "min-w-0 m-caption leading-tight sm:m-label-sm",
              step.state === "upcoming" ? "text-(--text-muted)" : "text-(--text-heading)",
              step.state === "blocked" && "text-(--danger-fg)",
            )}
          >
            {step.label}
            <span className="sr-only">
              {step.state === "done"
                ? " (done)"
                : step.state === "current"
                  ? " (current step)"
                  : step.state === "blocked"
                    ? " (needs your attention)"
                    : " (not started)"}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

function KycDocumentUpload({
  idToken,
  documentType,
  title,
  optional,
  description,
  disabled,
  onUploaded,
}: {
  idToken: string;
  documentType: KycDocumentType;
  title: string;
  optional?: boolean;
  description: string;
  disabled: boolean;
  onUploaded: () => void;
}) {
  const [selected, setSelected] = useState<File | null>(null);
  const [typeError, setTypeError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // One key per logical upload step, reused on retry until the upload succeeds.
  const presignKeyRef = useRef(createIdempotencyKeyManager());
  const confirmKeyRef = useRef(createIdempotencyKeyManager());

  function onPick(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    setTypeError(null);
    setUploadError(null);
    if (file && !isAllowedKycContentType(file.type)) {
      setSelected(null);
      const msg = "Unsupported file type. Allowed: JPEG, PNG, WebP, or PDF.";
      setTypeError(msg);
      toast.error(msg);
      return;
    }
    setSelected(file);
  }

  async function onUpload() {
    if (!selected || !isAllowedKycContentType(selected.type)) return;
    setUploadError(null);
    setUploading(true);
    try {
      await submitKycDocument({
        idToken,
        file: selected,
        contentType: selected.type,
        documentType,
        presignIdempotencyKey: presignKeyRef.current.current(),
        confirmIdempotencyKey: confirmKeyRef.current.current(),
      });
      // New logical upload next time.
      presignKeyRef.current.reset();
      confirmKeyRef.current.reset();
      setSelected(null);
      toast.success(`${title} uploaded successfully.`);
      onUploaded();
    } catch {
      const msg = "The upload failed. Please try again.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setUploading(false);
    }
  }

  return (
    <section
      data-slot="kyc-document-upload"
      data-document-type={documentType}
      className={cardClass}
    >
      <div className="flex items-center gap-2">
        <FileText className="size-5 text-(--text-heading)" />
        <span className="m-label-md font-bold text-(--text-heading)">{title}</span>
        {optional ? (
          <span className="text-sm font-medium text-(--text-subtle)">(optional)</span>
        ) : null}
      </div>
      <p className="m-body-sm text-(--text-muted)">{description}</p>

      <label
        className={cn(
          "flex flex-col items-center gap-2 rounded-[14px] border border-dashed p-4.5 text-center transition-colors",
          selected
            ? "border-(--teal-300) bg-(--surface-accent-soft)"
            : "border-(--border-strong) bg-(--surface-warm-soft) hover:bg-(--surface-warm)",
          disabled || uploading ? "cursor-not-allowed opacity-60" : "cursor-pointer",
        )}
      >
        {selected ? (
          <div className="flex w-full items-center gap-3 text-left">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-(--surface-card)">
              <FileText className="size-5.5 text-(--status-available-fg)" />
            </div>
            <div className="flex min-w-0 flex-col">
              <span className="truncate m-label-md font-bold text-(--text-heading)">
                {selected.name}
              </span>
              <span className="text-sm text-(--text-muted)">
                {formatFileSize(selected.size)} · ready to upload
              </span>
            </div>
          </div>
        ) : (
          <>
            <UploadCloud className="size-6 text-(--text-muted)" />
            <span className="m-body-sm text-(--text-muted)">
              JPEG, PNG, WebP, or PDF · click to choose
            </span>
          </>
        )}
        <input
          type="file"
          accept={ACCEPT_ATTR}
          className="sr-only"
          onChange={onPick}
          aria-label={`Choose ${title}`}
          disabled={disabled || uploading}
        />
      </label>

      {typeError ? (
        <span role="alert" className="sr-only">
          {typeError}
        </span>
      ) : null}

      {selected ? (
        <Button
          type="button"
          onClick={onUpload}
          disabled={disabled || uploading}
          className={cn(pillButtonClass, "h-12 w-full m-label-sm sm:w-auto sm:self-start sm:px-5 lg:h-(--d-control)")}
        >
          {uploading ? (
            <>
              <Spinner /> Uploading…
            </>
          ) : (
            <>
              <UploadCloud className="size-4" /> Upload
            </>
          )}
        </Button>
      ) : null}

      {uploadError ? (
        <span role="alert" className="sr-only">
          {uploadError}
        </span>
      ) : null}
    </section>
  );
}

function UploadedDocumentsList({ documents }: { documents: DoctorKycDocument[] }) {
  return (
    <div data-slot="kyc-documents" className="flex flex-col gap-2">
      <h2 className="m-label-md font-bold text-(--text-heading)">Uploaded documents</h2>
      {documents.length === 0 ? (
        <div
          data-slot="kyc-documents-empty"
          className="flex flex-col items-center gap-1 py-2 text-center text-sm text-(--text-muted)"
        >
          <Illustration name="doctor/kyc-upload" size="sm" />
          <p>No documents uploaded yet.</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {documents.map((doc) => (
            <li
              key={doc.documentId}
              data-slot="kyc-document"
              className="flex items-center justify-between gap-4 rounded-[14px] border border-(--border-subtle) px-3.5 py-3"
            >
              <span className="flex min-w-0 items-center gap-2">
                <FileText className="size-4 shrink-0 text-(--text-muted)" />
                <span className="truncate font-semibold text-(--text-heading)">
                  {formatDocumentType(doc.documentType)}
                </span>
              </span>
              <span className="shrink-0 text-xs text-(--text-subtle)">
                {formatUploadedAt(doc.uploadedAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Present the contract `documentType` enum as a readable label. */
function formatDocumentType(documentType: KycDocumentType): string {
  return documentType
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

/** Present an ISO timestamp as a readable date-time, falling back gracefully. */
function formatUploadedAt(uploadedAt: string): string {
  const date = new Date(uploadedAt);
  if (Number.isNaN(date.getTime())) return uploadedAt;
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}

export default DoctorKycView;
