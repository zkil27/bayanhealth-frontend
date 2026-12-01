"use client";

import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardCheck, Stethoscope } from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SeeAllLink } from "@/components/ui/brand";
import { cn } from "@/lib/utils";
import { bookingServices } from "@/types/booking.types";
import { useIdToken } from "@/stores/useAuthStore";
import type { AsyncState } from "@/lib/asyncView";

import { defaultWindow } from "../../lib/completedWindow";
import {
  fetchCompletedConsultationsInWindow,
  postConsultationHref,
  type CompletedConsultation,
} from "../consultations/CompletedConsultations";
import { CARD_HEADER_CLASS, CARD_TITLE_CLASS, RAIL_CARD_CLASS } from "./queueCard";

/** Rows shown in place before the doctor has to leave the dashboard for the full archive. */
const VISIBLE_CAP = 3;

/** Settled records, not a live queue — same cadence `CompletedConsultations` itself uses. */
const STALE_TIME_MS = 1000 * 60;

function formatOccurredAt(occurredAt?: string): string {
  if (!occurredAt) return "Recent";
  const date = new Date(occurredAt);
  if (Number.isNaN(date.getTime())) return "Recent";
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function serviceLabel(serviceType?: string): string {
  if (!serviceType) return "Consultation";
  return bookingServices.find((s) => s.value === serviceType)?.label ?? "Consultation";
}

/**
 * The sheet's lower deck — a static, non-accordion replacement for the
 * collapsible `CompletedConsultations` card this dashboard used to embed.
 *
 * The collapsible version was built for `/doctor/history`-style browsing (week
 * paging, an expand toggle), which is exactly the wrong shape for a dashboard
 * summary: collapsed, it left a tall empty void; expanded, it could dump
 * every one of a busy week's records into the page and blow out the layout
 * mid-render. This reads the same 7-day window through the same real query
 * (`fetchCompletedConsultationsInWindow` — no new endpoint), but always
 * renders top {@link VISIBLE_CAP} statically and sends "see more" to the real
 * archive route (`/doctor/history`) instead of expanding in place.
 *
 * **Left column** — the top 3 real completed consultations, service type +
 * date, linking to the post-consult workspace when one exists.
 *
 * **Right column** — "This week at a glance": a real breakdown of the same
 * window by service type. A brief asked for "Clinical Deliverables" counters
 * here (prescriptions/certs/lab-reviews awaiting signature, each hardcoded to
 * `0`) and links to `/guidelines/*` pages. Neither is real: there is no
 * endpoint listing a doctor's outstanding paperwork across consultations
 * (prescriptions and lab orders exist only *inside* one consultation record —
 * see `careContinuity.ts`), and `/guidelines/*` are not routes this app
 * serves. A permanent `0` would tell a physician "nothing is pending" when the
 * platform has no idea, and a guideline link would 404 — this panel fills the
 * same space with a number that is actually true.
 */
export function DoctorRecentConsultations() {
  const idToken = useIdToken();
  const dateWindow = useMemo(() => defaultWindow(), []);

  const query = useQuery({
    queryKey: [
      "doctor-completed-consultations",
      idToken,
      dateWindow.fromIso,
      dateWindow.toIso,
    ],
    queryFn: (): Promise<CompletedConsultation[]> =>
      fetchCompletedConsultationsInWindow(idToken ?? "", dateWindow),
    enabled: !!idToken,
    staleTime: STALE_TIME_MS,
    retry: false,
  });

  let state: AsyncState<CompletedConsultation[]>;
  if (idToken && query.isPending) {
    state = { status: "loading" };
  } else if (idToken && query.error) {
    state = {
      status: "error",
      message:
        query.error instanceof Error
          ? query.error.message
          : "Couldn't load your recent consultations.",
    };
  } else {
    state = { status: "data", value: query.data ?? [] };
  }

  // One card, two plain sections split by a 1px rule on desktop. The old
  // version put a cream box under each heading inside the workstation sheet.
  return (
    <section
      className={RAIL_CARD_CLASS}
      aria-labelledby="doctor-recent-consultations-heading"
      data-slot="doctor-recent-consultations"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* --------------------------------------------- recent consultations -- */}
        <div className="flex min-w-0 flex-col lg:col-span-7">
          <div className={CARD_HEADER_CLASS}>
            <div className="flex items-center gap-2">
              <h2 id="doctor-recent-consultations-heading" className={CARD_TITLE_CLASS}>
                Recent consultations
              </h2>
              {state.status === "data" ? (
                <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-muted px-2 text-xs font-semibold text-(--text-muted) tabular-nums">
                  {state.value.length}
                </span>
              ) : null}
            </div>
            <SeeAllLink
              href="/doctor/history"
              label={
                state.status === "data" && state.value.length > 0
                  ? `View all ${state.value.length}`
                  : "View history"
              }
              className="text-[13px]"
            />
          </div>

          <AsyncView
            state={state}
            onRetry={() => void query.refetch()}
            loading={
              <ul className="flex flex-col divide-y divide-(--border-subtle)" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex min-h-12 items-center gap-3 px-4 py-2.5">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 flex-1" />
                  </li>
                ))}
              </ul>
            }
          >
            {(entries) =>
              entries.length === 0 ? (
                <p className="px-4 py-6 text-center text-[13px] text-(--text-muted)">
                  No consultations completed in the last 7 days.
                </p>
              ) : (
                <ul className="flex flex-col divide-y divide-(--border-subtle)">
                  {entries.slice(0, VISIBLE_CAP).map((entry) => (
                    <RecentConsultationRow key={entry.bookingId} entry={entry} />
                  ))}
                </ul>
              )
            }
          </AsyncView>
        </div>

        {/* -------------------------------------------------- week at a glance -- */}
        <div className="flex min-w-0 flex-col border-t border-(--border-subtle) lg:col-span-5 lg:border-t-0 lg:border-l">
          <div className={CARD_HEADER_CLASS}>
            <h2 className={CARD_TITLE_CLASS}>This week at a glance</h2>
          </div>
          {state.status === "data" ? (
            <WeekGlance entries={state.value} />
          ) : (
            <div className="p-4">
              <Skeleton className="h-16 w-full rounded-(--radius-widget)" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

function RecentConsultationRow({ entry }: { entry: CompletedConsultation }) {
  const href = postConsultationHref(entry);
  const label = serviceLabel(entry.serviceType);
  const dateLabel = formatOccurredAt(entry.occurredAt);

  const body = (
    <div className="flex min-w-0 flex-1 items-center gap-2">
      <Stethoscope className="size-4 shrink-0 text-(--text-subtle)" aria-hidden />
      <span className="truncate text-sm font-semibold text-(--text-heading)">{label}</span>
      <span className="shrink-0 text-xs text-(--text-muted) tabular-nums">· {dateLabel}</span>
    </div>
  );

  return (
    <li
      className="flex min-h-12 items-center justify-between gap-3 px-4 py-2"
      data-slot="recent-consultation-row"
    >
      {body}
      {href ? (
        <Link
          href={href}
          className={cn(buttonVariants({ variant: "outline", size: "sm" }), "h-11 shrink-0 sm:h-8")}
        >
          Chart
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      ) : (
        <span className="shrink-0 text-xs text-(--text-subtle)">No record</span>
      )}
    </li>
  );
}

function WeekGlance({ entries }: { entries: CompletedConsultation[] }) {
  const byService = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of entries) {
      const label = serviceLabel(entry.serviceType);
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [entries]);

  return (
    <div className="flex flex-col gap-2 px-4 py-3">
      <div className="flex min-h-8 items-center justify-between text-sm">
        <span className="flex items-center gap-1.5 font-semibold text-(--text-heading)">
          <ClipboardCheck className="size-4 text-(--status-available-fg)" aria-hidden />
          Completed this week
        </span>
        <span className="text-[15px] font-bold text-(--text-heading) tabular-nums">{entries.length}</span>
      </div>
      {byService.length === 0 ? (
        <p className="text-[13px] text-(--text-muted)">Nothing completed yet this week.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-(--border-subtle) border-t border-(--border-subtle)">
          {byService.map(([label, count]) => (
            <li
              key={label}
              className="flex min-h-9 items-center justify-between text-[13px] text-(--text-muted)"
            >
              <span className="truncate">{label}</span>
              <span className="font-semibold text-(--text-heading) tabular-nums">{count}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
