"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ExternalLink, Link2, Loader2, TriangleAlert } from "lucide-react";
import AppButton from "@/components/primitives/AppButton";
import { CopySpan } from "@/components/primitives/CopySpan";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import { ApiError } from "@/lib/api";
import { createIdempotencyKeyManager } from "@/lib/idempotency";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  issueIntakeLink,
  type IntakeLinkIssueResponse,
} from "@/features/doctor/lib/api/intakeLink";

type Status =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "issued"; link: IntakeLinkIssueResponse; url: string }
  | { kind: "error"; message: string };

interface IssueIntakeLinkButtonProps {
  bookingId: string;
}

/** Build the patient-facing intake URL from the issued token. */
function intakeUrlForToken(token: string): string {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  return `${origin}/intake/${encodeURIComponent(token)}`;
}

/**
 * Doctor action that issues a one-time intake link for a booking and surfaces
 * the resulting patient URL (copyable + openable). Wired to the real
 * `POST /v1/bookings/{bookingId}/intake-link` endpoint — no mock.
 *
 * The idempotency key is held per logical issue so a retry after a transient
 * failure reuses the same key (the backend then returns the same link rather
 * than minting a second one).
 */
export function IssueIntakeLinkButton({ bookingId }: IssueIntakeLinkButtonProps) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  // One key manager per mounted button => stable across retries of this issue.
  const keys = useMemo(() => createIdempotencyKeyManager(), []);

  const handleIssue = async () => {
    if (!idToken) {
      toast.error("Your session has expired. Please sign in again.");
      setStatus({ kind: "idle" });
      return;
    }
    setStatus({ kind: "loading" });
    try {
      const res = await issueIntakeLink(bookingId, idToken, keys.current());
      // Success: this logical issue is done; the next click mints a fresh key.
      keys.reset();
      toast.success("Intake link generated.");
      setStatus({
        kind: "issued",
        link: res.data,
        url: intakeUrlForToken(res.data.token),
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : "Could not issue the intake link. Please try again.";
      toast.error(message);
      setStatus({ kind: "idle" });
    }
  };

  if (status.kind === "issued") {
    return (
      <div className="flex flex-col gap-2 rounded-(--m-radius-md) border border-(--status-available-fg)/30 bg-(--status-available-bg) p-3.5">
        <div className="flex items-center gap-1.5 m-label-sm text-(--status-available-fg)">
          <Link2 className="size-4" aria-hidden />
          Intake link ready
        </div>
        <p className="m-body-sm text-(--text-muted)">
          Share this one-time link with the patient to complete their intake form.
        </p>
        <div className="rounded-(--m-radius-sm) bg-(--surface-card) p-2.5 m-caption font-normal break-all text-(--text-body)">
          <CopySpan text={status.url} />
        </div>
        <div className="flex items-center justify-end">
          <Link href={`/intake/${encodeURIComponent(status.link.token)}`}>
            <AppButton type="button" variant="outline" className="h-12 rounded-full px-4 m-label-sm lg:h-(--d-control-sm)">
              <ExternalLink className="size-4" aria-hidden />
              Open intake form
            </AppButton>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <AppButton
        type="button"
        // Base pass: a secondary pill. The sheet footer owns the one primary
        // ("Confirm & send intake"); this was a second filled teal bar above it.
        variant="outline"
        onClick={handleIssue}
        disabled={status.kind === "loading"}
        className="h-12 w-full rounded-full m-label-sm lg:h-(--d-control)"
      >
        {status.kind === "loading" ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            Issuing link...
          </>
        ) : (
          <>
            <Link2 className="size-4" />
            {status.kind === "error" ? "Retry intake link" : "Issue intake link"}
          </>
        )}
      </AppButton>
    </div>
  );
}
