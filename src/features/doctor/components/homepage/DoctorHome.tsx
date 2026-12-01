
import { ActiveEncounterCommandCenter } from "./ActiveEncounterCommandCenter";
import { DoctorCommandBar } from "./DoctorCommandBar";
import { DoctorPatientQueue } from "./DoctorPatientQueue";
import { DoctorRecentConsultations } from "./DoctorRecentConsultations";
import { ScheduleCollisionBanner } from "./ScheduleCollisionBanner";
import { UpcomingTodayCard } from "./UpcomingTodayCard";

/**
 * Doctor home (`/doctor`) — Clinical Flight Deck & Two-Column Workspace.
 *
 * Layout Hierarchy:
 * 1. Top: Unified `DoctorCommandBar` consolidating Doctor Identity, Master Duty
 *    Switch, and the Shift Metrics Ribbon in one glanceable header.
 * 2. Main Stage (`lg:col-span-8`): Focused on urgent clinical tasks —
 *    Active Encounter Command Center, Schedule Collision Banner, Unified Patient
 *    Triage Queue, and Recent Consultations.
 * 3. Schedule Rail (`lg:col-span-4`): Anchors Today's Agenda timeline, daily
 *    slots, and calendar navigation.
 *
 * Overhaul Phase 4 (DESIGN.md "Layout", "No Nested Cards"): every block is a
 * single white card directly on the shell canvas. The main stage is no longer
 * an outer white sheet holding cream boxes, and nothing stretches to the
 * viewport height: cards hug their content and `<main>` (the shell) scrolls.
 * Gutters come from the shell's `<main>`, so the page adds none of its own.
 */
export function DoctorHome() {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-6xl flex-col gap-4 pb-4">
      {/* ------------------------------- top operational command bar -- */}
      <DoctorCommandBar />

      {/* ------------------------- dual-column clinical cockpit grid -- */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
        {/* --------------------------------- main stage: clinical work -- */}
        <section
          data-slot="doctor-main-stage"
          aria-label="Clinical Workstation"
          className="flex min-w-0 flex-col gap-4 lg:col-span-8"
        >
          <ActiveEncounterCommandCenter />
          <ScheduleCollisionBanner />
          <DoctorPatientQueue />
          {/*
            Phones keep Today to "who needs me now"; past consults live one tap
            away under the Consults tab. `contents` leaves the desktop layout
            untouched.
          */}
          <div className="hidden lg:contents">
            <DoctorRecentConsultations />
          </div>
        </section>

        {/* ------------------------------ right rail: schedule context -- */}
        <aside
          data-slot="doctor-schedule-rail"
          aria-label="Today's Schedule & Agenda"
          className="flex min-w-0 flex-col lg:col-span-4"
        >
          <UpcomingTodayCard />
        </aside>
      </div>
    </div>
  );
}
