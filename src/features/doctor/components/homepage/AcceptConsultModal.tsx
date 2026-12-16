"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useDoctorShiftMetrics } from "@/features/doctor/hooks/useDoctorShiftMetrics";

/** Same window `ScheduleCollisionBanner` warns inside — one definition of "soon". */
const COLLISION_WINDOW_MS = 20 * 60 * 1000;

export interface AcceptConsultTarget {
  bookingId: string;
  /** The real display name, or a `Ref XXXXXX` fallback — never invented. */
  name: string;
  serviceLabel: string | null;
  amountLabel: string | null;
  requestedLabel: string | null;
}

interface AcceptConsultModalProps {
  target: AcceptConsultTarget | null;
  isOpen: boolean;
  isSubmitting: boolean;
  errorMessage: string | null;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * The safety gate between a queue row and actually committing to a patient.
 *
 * One deliberate correction from the "accept = enter the call" framing this
 * feature was first specced with: accepting a pool or incoming request only
 * assigns the doctor to the booking (`acceptRequest` / `acceptPatient`) — it
 * does not start the consultation. The booking then surfaces on
 * `ReadyToStartCard`'s "ready" queue for an explicit, separate Start action.
 * Promising an immediate room entry here would be wrong for both of the two
 * queue types this modal actually gates.
 *
 * The collision warning reuses `useDoctorShiftMetrics` — the same
 * `nextAppointment` `ScheduleCollisionBanner` already reads from a shared
 * cache entry — rather than adding a second read or inventing one.
 */
export function AcceptConsultModal({
  target,
  isOpen,
  isSubmitting,
  errorMessage,
  onClose,
  onConfirm,
}: AcceptConsultModalProps) {
  const { metrics, isLoading: metricsLoading } = useDoctorShiftMetrics();
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => setNowMs(Date.now()), 15_000);
    return () => clearInterval(id);
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isSubmitting) onClose();
    };
    if (isOpen) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen || !target) return null;

  let collision: { dueLabel: string; minutesUntil: number } | null = null;
  if (!metricsLoading && metrics.nextAppointment) {
    const dueMs = Date.parse(metrics.nextAppointment.scheduledAt);
    if (!Number.isNaN(dueMs)) {
      const remainingMs = dueMs - nowMs;
      if (remainingMs >= 0 && remainingMs <= COLLISION_WINDOW_MS) {
        collision = {
          dueLabel: new Date(dueMs).toLocaleTimeString(undefined, {
            hour: "numeric",
            minute: "2-digit",
          }),
          minutesUntil: Math.max(0, Math.round(remainingMs / 60_000)),
        };
      }
    }
  }

  // Portalled to <body> so no ancestor stacking context (the dashboard's
  // sheets, the mobile nav) can sit above this dialog or its action footer.
  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      data-slot="accept-consult-modal"
      className="fixed inset-0 z-50 flex items-end justify-center bg-(--m-scrim) sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      {/* Below `sm` this docks to the bottom edge as a sheet, so Confirm sits in the thumb zone. */}
      <div className="max-h-[92dvh] w-full max-w-md overflow-y-auto overscroll-contain rounded-t-(--m-radius-sheet) border border-b-0 border-(--border-subtle) bg-(--surface-card) shadow-(--m-elev-sheet) sm:max-h-none sm:overflow-hidden sm:rounded-(--m-radius-lg) sm:border-b">
        <div className="flex items-center justify-between gap-3 border-b border-(--border-subtle) bg-(--surface-card) px-4 py-3 sm:px-6 sm:py-4">
          <div>
            <span className="rounded-md border border-(--status-available-fg)/25 bg-(--status-available-bg) px-2 py-0.5 m-caption font-semibold text-(--status-available-fg)">
              Clinical duty confirmation
            </span>
            <h3 id="accept-consult-title" className="mt-1 text-base font-bold text-(--text-heading)">Accept this patient?</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close"
            className="-mr-2 flex size-12 items-center justify-center rounded-full lg:size-(--d-control-sm) text-(--text-muted) transition-colors hover:bg-(--surface-warm-soft) hover:text-(--text-heading) disabled:opacity-40"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="space-y-4 p-4 text-sm sm:p-6 sm:text-xs">
          <div className="space-y-2 rounded-2xl border border-(--border-subtle) bg-(--surface-sunken) p-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-bold text-(--text-heading)">{target.name}</span>
              {target.amountLabel ? (
                <span className="rounded-md bg-(--status-available-bg) px-2 py-0.5 font-mono m-caption font-bold text-(--status-available-fg)">
                  {target.amountLabel}
                </span>
              ) : null}
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-(--text-muted)">
              {target.serviceLabel ? <span className="capitalize">{target.serviceLabel}</span> : null}
              {target.requestedLabel ? <span>Requested {target.requestedLabel}</span> : null}
            </div>
          </div>

          {collision ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-(--status-soon-fg)/25 bg-(--status-soon-bg) p-3.5 text-(--status-soon-fg)">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" />
              <div>
                <span className="block m-caption font-bold">Upcoming appointment conflict</span>
                <p className="mt-0.5 m-caption">
                  You have a scheduled consultation at{" "}
                  <span className="font-semibold">{collision.dueLabel}</span> (in{" "}
                  {collision.minutesUntil}m). Accepting this now may delay it.
                </p>
              </div>
            </div>
          ) : null}

          <div className="flex items-start gap-2 rounded-xl border border-(--border-subtle) bg-(--surface-sunken) p-3 text-(--text-muted)">
            <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-(--teal-700)" />
            <p className="leading-relaxed">
              Accepting assigns you as the doctor of record for this booking. You will start the
              consultation separately from the queue once you&apos;re ready.
            </p>
          </div>

          {errorMessage ? (
            <p role="alert" className="m-caption font-semibold text-(--danger-fg)">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-(--border-subtle) bg-(--surface-card) px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] sm:px-6 sm:py-4">
          <Button type="button" variant="outline" size="sm" className="h-12 rounded-full px-5 m-label-sm sm:h-(--d-control-sm) sm:px-3.5" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="button" variant="primary" size="sm" className="h-12 flex-1 rounded-full m-label-md font-bold sm:h-(--d-control-sm) sm:m-label-sm" onClick={onConfirm} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Spinner className="mr-1.5 size-3.5" />
                Assigning…
              </>
            ) : (
              "Confirm & accept"
            )}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
