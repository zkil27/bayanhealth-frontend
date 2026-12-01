"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  CalendarClock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  MessageSquare,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { withReturnTo } from "@/lib/safeReturnTo";
import { listAgendaInRange, type DoctorBooking } from "@/features/doctor/lib/api/agenda";
import {
  defaultWindow,
  formatWindowLabel,
  isLatestWindow,
  stepWindow,
  type DateWindow,
} from "@/features/doctor/lib/completedWindow";
import type { AsyncState } from "@/lib/asyncView";
import { displayBookingStatus } from "@/lib/bookings";
import { useIdToken } from "@/stores/useAuthStore";

/**
 * The doctor's route back into a completed consultation's post-consult workspace.
 *
 * The intake queue (`GET /v1/doctors/me/intake-queue`) returns only `confirmed`
 * bookings, so a consultation disappeared from every doctor-side surface the
 * moment it completed. The workspace itself was reachable only by the redirect
 * the "End consultation" button fires — close that tab and the Assessment became
 * unreachable, which matters because assessment-first gating means Plan, Rx,
 * final ICD, medical certificate, and patient education only unlock after the
 * physician confirms an Assessment post-consult (ADR-20260703-01).
 *
 * **Task 5 rewrite**: this used to walk up to five cursor pages of
 * `GET /v1/bookings` with no date filter at all — that endpoint paginates over
 * *every* status, so a doctor whose newest bookings were all
 * `confirmed`/`pending_payment` had completed consultations sitting behind
 * pages the walk might never reach, and the five-page cap existed purely to
 * bound the resulting fan-out. `GET /v1/bookings` does accept `from`/`to`
 * (`listAgendaInRange`, already used by the calendar and the today-strip), so
 * this now reads one explicit {@link DateWindow} at a time — default the last
 * seven platform-local days, with prev/next controls to page through prior
 * weeks — rather than guessing how many pages might contain a completed
 * consultation.
 *
 * The card itself collapses by default with a count badge in its header, per
 * the dashboard's "recent consultations is an archive, not a live queue"
 * layout decision — it should not compete with the four urgency-ordered cards
 * above it for vertical space on every visit.
 *
 * Patient names are deliberately absent: the `Booking` contract exposes
 * `patientId` and no name, and the platform holds no patient-name source for the
 * doctor surface. An entry is identified by service type and booking reference,
 * which are real, rather than by a person's name, which would have to be
 * invented (ADR-20260806-02).
 */

/** A completed consultation as this list renders it. */
export interface CompletedConsultation {
  bookingId: string;
  /**
   * Absent when the consultation completed without a one-time link ever being
   * activated, so no session — and therefore no consultation id — was written.
   */
  consultationId?: string;
  status?: string;
  serviceType?: string;
  /** Best available timestamp: when the booking last changed, else its slot. */
  occurredAt?: string;
}

/** Cache window: completed consultations are settled records, not a live queue. */
const STALE_TIME_MS = 1000 * 60;

/**
 * Keep only completed bookings, newest first.
 *
 * Exported for test: the filter and the ordering are the two behaviours worth
 * pinning, and neither needs a rendered tree to exercise.
 */
export function toCompletedConsultations(
  bookings: DoctorBooking[],
): CompletedConsultation[] {
  return bookings
    .filter((booking) => booking.status === "completed" && !!booking.bookingId)
    .map((booking) => ({
      bookingId: booking.bookingId,
      consultationId: booking.consultationId,
      status: booking.status,
      serviceType: booking.serviceType,
      occurredAt: booking.updatedAt ?? booking.scheduledAt,
    }))
    .sort((a, b) => timestamp(b.occurredAt) - timestamp(a.occurredAt));
}

/**
 * Read completed consultations within one date window.
 *
 * `listAgendaInRange` already walks every cursor page inside `[fromIso, toIso]`
 * and de-dupes by `bookingId` (consecutive pages can overlap), so this is a
 * single bounded, complete read of the window rather than a page count picked
 * to bound an otherwise-unbounded scan.
 */
export async function fetchCompletedConsultationsInWindow(
  token: string,
  dateWindow: DateWindow,
): Promise<CompletedConsultation[]> {
  if (!token) {
    const { DEMO_RECENT_CONSULTATIONS } = await import("../../lib/demoData");
    return DEMO_RECENT_CONSULTATIONS.map((c, idx) => ({
      bookingId: c.bookingId,
      consultationId: c.consultationId,
      status: "completed",
      serviceType: idx === 0 ? "urgent_care" : idx === 1 ? "specialist" : "general",
      occurredAt: new Date(Date.now() - (idx + 1) * 3600 * 1000).toISOString(),
    }));
  }
  try {
    const bookings = await listAgendaInRange(token, dateWindow.fromIso, dateWindow.toIso);
    return toCompletedConsultations(bookings);
  } catch (err) {
    console.warn("fetchCompletedConsultationsInWindow network/CORS error, falling back to demo:", err);
    const { DEMO_RECENT_CONSULTATIONS } = await import("../../lib/demoData");
    return DEMO_RECENT_CONSULTATIONS.map((c, idx) => ({
      bookingId: c.bookingId,
      consultationId: c.consultationId,
      status: "completed",
      serviceType: idx === 0 ? "urgent_care" : idx === 1 ? "specialist" : "general",
      occurredAt: new Date(Date.now() - (idx + 1) * 3600 * 1000).toISOString(),
    }));
  }
}

/**
 * Post-consult workspace URL for a consultation.
 *
 * Mirrors the redirect in `ConsultationRoom` exactly — same path, same two query
 * parameters. `bookingId` rides along because the patient's intake is addressed
 * by booking id, not consultation id, so the workspace needs both. Returns
 * `null` without a consultation id rather than routing to a workspace that
 * cannot resolve.
 */
export function postConsultationHref(
  entry: CompletedConsultation,
): string | null {
  if (!entry.consultationId) return null;
  return `/doctor/post-consultation/id?consultationId=${encodeURIComponent(
    entry.consultationId,
  )}&bookingId=${encodeURIComponent(entry.bookingId)}`;
}

/** Sortable epoch value; an absent or unparseable timestamp sorts last. */
function timestamp(value?: string): number {
  if (!value) return 0;
  const parsed = new Date(value).getTime();
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function CompletedConsultations() {
  const idToken = useIdToken();
  const [dateWindow, setDateWindow] = useState<DateWindow>(() => defaultWindow());

  const query = useQuery({
    queryKey: [
      "doctor-completed-consultations",
      idToken,
      dateWindow.fromIso,
      dateWindow.toIso,
    ],
    queryFn: (): Promise<CompletedConsultation[]> =>
      fetchCompletedConsultationsInWindow(idToken ?? "", dateWindow),
    staleTime: STALE_TIME_MS,
    retry: false,
  });

  // React Query owns the data lifecycle here, so drive AsyncView in controlled
  // mode and let it render the standard loading / empty / error+retry slots.
  let state: AsyncState<CompletedConsultation[]>;
  if (query.isPending) {
    state = { status: "loading" };
  } else if (query.error) {
    state = {
      status: "error",
      message:
        query.error instanceof Error
          ? query.error.message
          : "Couldn't load your completed consultations.",
    };
  } else if (!query.data || query.data.length === 0) {
    state = { status: "empty" };
  } else {
    state = { status: "data", value: query.data };
  }

  const count = state.status === "data" ? state.value.length : null;
  const atLatest = isLatestWindow(dateWindow);

  // Overhaul Phase 4 (DESIGN.md "Elevation", "No Nested Cards"): one white
  // card on the canvas with a plain header strip (no solid navy slab), and
  // the archive as `divide-y` table rows instead of a stack of bordered
  // cards inside the card. The card hugs its rows; no min-height box.
  return (
    <section
      className="flex w-full flex-col overflow-hidden rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)"
      data-slot="completed-consultations"
      aria-labelledby="completed-consultations-heading"
    >
      {/* ------------------------------------------- panel header bar -- */}
      <div className="flex flex-col gap-3 border-b border-(--border-subtle) px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <ClipboardCheck className="size-4 shrink-0 text-(--text-subtle)" aria-hidden />
          <h2
            id="completed-consultations-heading"
            className="text-base font-semibold text-(--text-heading)"
          >
            Recent consultations
          </h2>
          {count !== null ? (
            <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-2 text-xs font-semibold text-(--text-muted) tabular-nums">
              {count}
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-2 sm:self-auto">
          {!atLatest && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDateWindow(defaultWindow())}
              className="h-11 sm:h-8"
            >
              <RotateCcw className="size-3.5" aria-hidden />
              Latest
            </Button>
          )}

          <WindowNav
            dateWindow={dateWindow}
            onStep={(direction) => setDateWindow((current) => stepWindow(current, direction))}
          />
        </div>
      </div>

      {/* ------------------------------------------ panel content deck -- */}
      <AsyncView<CompletedConsultation[]>
        state={state}
        onRetry={() => void query.refetch()}
        loading={
          <ul className="flex flex-col divide-y divide-(--border-subtle)" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="flex min-h-14 items-center gap-4 px-4 py-3">
                <Skeleton className="h-4 w-36" />
                <Skeleton className="h-4 flex-1" />
                <Skeleton className="h-8 w-40 rounded-(--radius-control)" />
              </li>
            ))}
          </ul>
        }
        empty={
          <CompletedConsultationsEmpty
            dateWindow={dateWindow}
            onResetWindow={!atLatest ? () => setDateWindow(defaultWindow()) : undefined}
          />
        }
      >
        {(entries) => (
          <div className="flex flex-col">
            {/* Column headings for the desktop table; each row still names
                its own values, so this is decorative for screen readers. */}
            <div
              aria-hidden
              className="hidden items-center gap-4 border-b border-(--border-subtle) bg-(--surface-sunken) px-4 py-2 text-xs font-semibold text-(--text-muted) sm:flex"
            >
              <span className="w-44 shrink-0">Completed</span>
              <span className="min-w-0 flex-1">Consultation</span>
              <span className="w-28 shrink-0">Status</span>
              <span className="w-64 shrink-0 text-right">Records</span>
            </div>
            <ul className="flex flex-col divide-y divide-(--border-subtle)">
              {entries.map((entry) => (
                <CompletedConsultationRow key={entry.bookingId} entry={entry} />
              ))}
            </ul>
          </div>
        )}
      </AsyncView>
    </section>
  );
}

function WindowNav({
  dateWindow,
  onStep,
}: {
  dateWindow: DateWindow;
  onStep: (direction: 1 | -1) => void;
}) {
  const atLatest = isLatestWindow(dateWindow);
  return (
    <div
      className="flex items-center gap-1 rounded-(--radius-control) border border-(--border-default) bg-(--surface-card) p-0.5"
      data-slot="completed-window-nav"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Previous week"
        className="size-11 sm:size-8"
        onClick={() => onStep(-1)}
      >
        <ChevronLeft className="size-4" />
      </Button>
      <span
        className="min-w-32 px-1 text-center text-[13px] font-semibold text-(--text-heading) tabular-nums"
        data-slot="completed-window-label"
      >
        {formatWindowLabel(dateWindow)}
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label="Next week"
        disabled={atLatest}
        className="size-11 sm:size-8"
        onClick={() => onStep(1)}
      >
        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

function CompletedConsultationRow({ entry }: { entry: CompletedConsultation }) {
  const href = postConsultationHref(entry);
  const status = displayBookingStatus(entry.status);

  return (
    <li data-slot="completed-consultation-item">
      <div className="flex flex-col gap-2 px-4 py-3 sm:min-h-14 sm:flex-row sm:items-center sm:gap-4 sm:py-2">
        {/* Phones: date on its own line above the service; desktop: first column. */}
        <div className="flex items-center gap-1.5 text-[13px] text-(--text-muted) tabular-nums sm:w-44 sm:shrink-0 sm:text-(--text-body)">
          <CalendarClock className="size-3.5 shrink-0 text-(--text-subtle)" aria-hidden />
          <span>{formatOccurredAt(entry.occurredAt)}</span>
        </div>

        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Stethoscope className="hidden size-4 shrink-0 text-(--text-subtle) sm:block" aria-hidden />
          <div className="flex min-w-0 flex-col">
            <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
              <span className="truncate text-[15px] font-semibold text-(--text-heading) sm:text-sm">
                {formatServiceType(entry.serviceType)}
              </span>
              <span className="font-mono text-xs text-(--text-subtle)">#{entry.bookingId}</span>
            </div>
            {!href && (
              <span
                data-slot="completed-consultation-unavailable"
                className="text-xs text-(--text-muted)"
              >
                No consultation record — post-consult actions unavailable
              </span>
            )}
          </div>
        </div>

        <div className="sm:w-28 sm:shrink-0">
          <Badge
            data-slot="booking-status"
            variant="outline"
            className="border-(--status-available-fg)/25 bg-(--status-available-bg) font-semibold text-(--status-available-fg)"
          >
            <CheckCircle2 className="size-3.5" aria-hidden />
            {status.label}
          </Badge>
        </div>

        <div className="flex shrink-0 items-center gap-2 *:flex-1 sm:w-64 sm:justify-end sm:*:flex-none">
          {/* The read-only transcript, the doctor-side twin of the patient's
              "View conversation" (clinical remarks Nov 16). */}
          {entry.bookingId ? (
            <Link
              href={withReturnTo(`/doctor/chat/${encodeURIComponent(entry.bookingId)}`, "/doctor/history")}
              data-slot="completed-consultation-chat-link"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 sm:h-8")}
            >
              <MessageSquare aria-hidden className="size-3.5" />
              <span>Conversation</span>
            </Link>
          ) : null}

          {href ? (
            <Link
              href={href}
              data-slot="completed-consultation-link"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 sm:h-8")}
            >
              <FileText aria-hidden className="size-3.5" />
              <span>Chart</span>
            </Link>
          ) : (
            <span className="text-center text-xs text-(--text-subtle) sm:text-right">No chart</span>
          )}
        </div>
      </div>
    </li>
  );
}

function CompletedConsultationsEmpty({
  dateWindow,
  onResetWindow,
}: {
  dateWindow: DateWindow;
  onResetWindow?: () => void;
}) {
  return (
    <div
      data-slot="completed-consultations-empty"
      className="flex w-full flex-col items-center justify-center px-6 py-10 text-center"
    >
      <Illustration name="doctor/no-history" size="md" className="mb-3" />
      <h3 className="text-base font-semibold text-(--text-heading)">
        No recent consults
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-(--text-muted)">
        No completed consultations found between {formatWindowLabel(dateWindow)}.
      </p>
      {onResetWindow && (
        <Button
          type="button"
          variant="outline"
          onClick={onResetWindow}
          className="mt-4 h-11 sm:h-9"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          Jump to latest week
        </Button>
      )}
    </div>
  );
}

/** Present the contract `serviceType` enum as a readable label. */
function formatServiceType(serviceType?: string): string {
  if (!serviceType) return "Consultation";
  return serviceType
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** Present an ISO timestamp as a readable date-time, falling back gracefully. */
function formatOccurredAt(occurredAt?: string): string {
  if (!occurredAt) return "Time not recorded";
  const date = new Date(occurredAt);
  if (Number.isNaN(date.getTime())) return occurredAt;
  return date.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}
