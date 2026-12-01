"use client";

import Link from "next/link";
import { ArrowRight, Clock, PauseCircle, Radio, Video } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import { StatusText } from "@/components/ui/status-text";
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
 * Overhaul Phase 4: the idle state is a slim white card on the canvas (no
 * cream fill, no eyebrow label); the active state is a mint-tinted card with
 * status said in words (`StatusText`) and one solid teal room link, instead
 * of a solid navy slab with white palette text.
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
        className="hidden min-h-14 items-center justify-between gap-3 rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) px-4 py-2.5 shadow-(--shadow-card) sm:flex"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-(--radius-widget) bg-muted text-(--text-muted)">
            <Video className="size-4" aria-hidden />
          </span>
          <div className="flex min-w-0 flex-col">
            <span className="text-sm font-semibold text-(--text-heading)">
              No consultation currently in room
            </span>
            <span className="text-xs text-(--text-muted)">Active encounter</span>
          </div>
        </div>

        <StatusText tone={isOnDuty ? "success" : "neutral"} icon={isOnDuty ? Radio : PauseCircle}>
          {isOnDuty ? "Standby for calls" : "Duty paused"}
        </StatusText>
      </div>
    );
  }

  return (
    <div
      data-slot="active-encounter-command-center"
      data-state={isLive ? "live" : "ready"}
      // A semantic state (a patient is waiting on this doctor), so the card
      // takes the mint "available" tint and a teal edge instead of a solid
      // navy slab. The one solid teal button is the room link.
      className="flex flex-col justify-between gap-3 rounded-(--radius-card) border border-(--status-available-fg)/35 bg-(--status-available-bg) p-4 shadow-(--shadow-card) sm:flex-row sm:items-center"
    >
      <div className="flex min-w-0 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-(--radius-widget) border border-(--status-available-fg)/25 bg-(--surface-card) text-(--status-available-fg)">
          <Video className="size-5" aria-hidden />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-bold text-(--text-heading)">{active.name}</h3>
            <StatusText tone={isLive ? "success" : "attention"} icon={isLive ? Radio : Clock} size="sm">
              {isLive ? "Call in progress" : "Ready to start"}
            </StatusText>
            <HistoryStatusChip bookingId={active.bookingId} />
          </div>
          <p className="text-[13px] text-(--text-muted)">
            {serviceLabel(active.serviceType) ??
              (isLive ? "Consultation in progress" : "Accepted — waiting to start")}
          </p>
        </div>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-nowrap sm:self-center">
        {!isLive ? <NoShowControl item={active} /> : null}
        <ViewIntakeDrawer bookingId={active.bookingId} name={active.name} />
        <Link
          href={
            active.bookingId === "demo-active-encounter"
              ? "/consultation/room/demo"
              : `/consultation/room/${encodeURIComponent(active.bookingId)}`
          }
          data-slot="command-center-return-link"
          className={cn(
            buttonVariants({ size: "default" }),
            "h-12 flex-1 gap-1.5 px-4 sm:h-9 sm:flex-none",
          )}
        >
          <Video className="size-4" aria-hidden />
          {isLive ? "Return to room" : "Open room"}
          <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </div>
  );
}
