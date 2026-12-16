"use client";

import Link from "next/link";
import { ArrowRight, Video } from "lucide-react";

import { cn } from "@/lib/utils";
import { useMyDoctorProfile } from "@/features/doctor/hooks/useMyDoctorProfile";
import { useActiveEncounter } from "../../hooks/useActiveEncounter";
import { HistoryStatusChip } from "@/features/consultation/components/patientHistory/HistoryStatusChip";
import { NoShowControl, serviceLabel, ViewIntakeDrawer } from "./DoctorPatientQueue";

/**
 * The Clinical Command Center — a permanently mounted rail card that anchors
 * "what does this doctor need to do next with an accepted patient" as one
 * homing beacon, glanceable when idle and actionable the moment there is
 * something to act on, without hunting through the queue below.
 *
 * This is a *view* of {@link useActiveEncounter}, not a second tracker of it.
 * The prior Command Center (`ClinicalCommandCenter.tsx`, removed in the
 * "rebuild the operational home dashboard" pass — see `DoctorHome`'s doc
 * comment) carried its own idea of "active" that could disagree with the
 * queue's. This one reads the exact same derived value, so the two can never
 * show a different patient or disagree about whether anyone is in the room.
 *
 * Two encounter states, not one, since `DoctorPatientQueue` accepting a
 * booking (`useDoctorQueueSummary`'s own accept flow) now removes that row
 * from the queue immediately rather than leaving it there relabelled:
 * - **Ready, not started** (on-demand only — see `useActiveEncounter`'s own
 *   doc comment on why a scheduled booking never reaches this card): "Open
 *   room" starts the same way `AppointmentPopover` already starts a scheduled
 *   one — from inside the room itself, not a second Start control duplicated
 *   here. The no-show control moves here with it, verbatim, since the row
 *   that used to carry it no longer renders.
 * - **In progress**: "Return to room", unchanged from before.
 *
 * Deliberately does not render: a radar ping animation, a "live connection"
 * chip, or a chime tester — none of those are real (every queue on this
 * dashboard is polled REST, not pushed; see `DoctorPatientQueue`'s
 * `StandbyPanel` doc comment for the same call). It also does not show
 * age/sex or an allergy flag — the backend has neither field on a booking or
 * intake entry, so a card here cannot honestly claim them.
 *
 * `min-h-[148px]` keeps the card's own footprint stable across idle/active so
 * the agenda card beneath it does not jump as a consultation is accepted,
 * started, and ends.
 */
export function ActiveEncounterCommandCenter() {
  const { item: active } = useActiveEncounter();
  const { profile } = useMyDoctorProfile();
  const isOnDuty = profile ? (profile.onDemandAvailable ?? false) : true;
  const isLive = active?.isInProgress ?? false;

  if (!active) {
    return (
      // Idle state is hidden below `sm`: on a phone it only repeated the duty
      // capsule directly above it ("Standby for calls" / "Duty paused") and
      // pushed the queue a full card lower. The active state always shows.
      <div
        data-slot="active-encounter-command-center"
        className="hidden min-h-(--d-row-2line) items-center justify-between gap-3 rounded-(--m-radius-md) bg-(--surface-sunken) px-4 py-2.5 sm:flex dark:bg-(--surface-raised)"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-9 items-center justify-center rounded-(--m-radius-sm) bg-(--surface-card) text-(--text-muted)">
            <Video className="size-4" aria-hidden />
          </span>
          <div className="flex flex-col">
            <span className="m-caption text-(--text-muted)">Active encounter</span>
            <span className="m-label-sm text-(--text-heading)">
              No consultation currently in room
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 m-caption",
              isOnDuty
                ? "bg-(--status-available-bg) text-(--status-available-fg)"
                : "bg-(--surface-card) text-(--text-muted)",
            )}
          >
            <span
              className={cn(
                "size-1.5 rounded-full",
                isOnDuty ? "bg-(--status-available-fg)" : "bg-(--gray-fg)",
              )}
              aria-hidden
            />
            {isOnDuty ? "Standby for calls" : "Duty paused"}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      data-slot="active-encounter-command-center"
      className="flex flex-col justify-between gap-4 rounded-(--m-radius-lg) bg-(--surface-brand) p-4 text-(--text-on-brand) sm:flex-row sm:items-center lg:px-5 dark:border dark:border-(--border-subtle)"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--text-on-brand)/10 text-(--teal-300)">
          <Video className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <span className="m-caption text-(--text-on-brand)/75">Active encounter</span>
            <span
              className={cn(
                "inline-flex items-center gap-1 m-caption font-semibold",
                isLive ? "text-(--teal-300)" : "text-(--status-soon-fg)",
              )}
            >
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isLive ? "bg-(--teal-300)" : "bg-(--status-soon-fg)",
                )}
                aria-hidden
              />
              {isLive ? "Call in progress" : "Ready to start"}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="m-label-lg font-bold text-(--text-on-brand)">{active.name}</h3>
            <HistoryStatusChip bookingId={active.bookingId} />
          </div>
          <p className="m-body-sm text-(--text-on-brand)/75">
            {serviceLabel(active.serviceType) ??
              (isLive ? "Consultation in progress" : "Accepted — waiting to start")}
          </p>
        </div>
      </div>

      {/*
        Phones: the secondary controls share the first line and "Open room"
        takes its own full-width line under the thumb (it wrapped to two lines
        when three buttons shared 360px). Desktop: one inline row.
      */}
      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:self-center">
        {!isLive ? <NoShowControl item={active} /> : null}
        <ViewIntakeDrawer
          bookingId={active.bookingId}
          name={active.name}
          triggerClassName="h-12 rounded-(--m-radius-md) border-(--text-on-brand)/30 bg-transparent text-(--text-on-brand) hover:bg-(--text-on-brand)/10 hover:text-(--text-on-brand) sm:size-(--d-control)"
        />
        <Link
          href={
            active.bookingId === "demo-active-encounter"
              ? "/consultation/room/demo"
              : `/consultation/room/${encodeURIComponent(active.bookingId)}`
          }
          data-slot="command-center-return-link"
          className="inline-flex h-12 w-full items-center justify-center gap-1.5 rounded-full bg-(--teal-500) px-5 m-label-md font-bold whitespace-nowrap text-(--surface-brand) shadow-(--shadow-btn-inset) transition-colors hover:bg-(--teal-400) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) sm:h-(--d-control) sm:w-auto sm:px-4 sm:m-label-sm"
        >
          <Video className="size-4" aria-hidden />
          {isLive ? "Return to room" : "Open room"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
