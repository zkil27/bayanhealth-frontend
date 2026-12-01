"use client";

import { StatusText } from "@/components/ui/status-text";
import type { BookingIntakeForm } from "@/features/doctor/lib/api/bookingIntake";
import { useHasHistoryDraft } from "@/features/consultation/hooks/usePatientHistory";

import { PatientHistoryPanel } from "./PatientHistoryPanel";

/**
 * The patient chart inside the post-consult rail's Chart tab, editable, with
 * "Save as version N" at its foot. It used to be a disclosure stacked under
 * the lab results and the intake; the rail's tabs now do that job, so the
 * chart opens straight to its content. The rail keeps the tab mounted, so a
 * draft and an open section editor survive switching to Intake or Labs.
 */
export function PatientHistoryRailSection({
  bookingId,
  intake,
  doctorName,
}: {
  bookingId: string;
  intake?: BookingIntakeForm | null;
  doctorName?: string;
}) {
  const hasDraft = useHasHistoryDraft(bookingId);

  return (
    <section data-slot="patient-history-rail" aria-labelledby="pmh-rail-title">
      <div className="flex flex-wrap items-center gap-2 px-3.5 pt-3">
        <h3 id="pmh-rail-title" className="text-sm font-bold text-(--text-heading)">
          Past medical history
        </h3>
        {hasDraft ? (
          <StatusText tone="attention" size="sm">
            Not saved
          </StatusText>
        ) : null}
      </div>
      <PatientHistoryPanel
        bookingId={bookingId}
        intake={intake}
        mode="edit"
        saveEnabled
        savedBy={doctorName}
        showTitle={false}
      />
    </section>
  );
}
