"use client";

import { memo } from "react";
import { ClipboardCheck, FileText, History, PanelRightClose, PanelRightOpen } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { BookingIntakeForm } from "@/features/doctor/lib/api/bookingIntake";

import { PatientHistoryRailSection } from "../patientHistory/PatientHistoryRailSection";
import { useHasHistoryDraft } from "../../hooks/usePatientHistory";
import { LabResultsSection } from "./LabResultsSection";
import { PatientDetails } from "./PatientDetails";

/** Sticky, scan-first patient context for the post-consult doctor workspace. */
export const PatientRail = memo(function PatientRail({
  bookingId,
  intake,
  consultationId,
  token,
  collapsed = false,
  onToggleCollapse,
  doctorName,
}: {
  bookingId?: string;
  /** With a token, the rail also lists this consultation's lab requests and uploads. */
  consultationId?: string;
  token?: string;
  /** Intake already loaded by the workspace, to avoid fetching it twice. */
  intake?: BookingIntakeForm | null;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  /** Stamped on a saved chart version. */
  doctorName?: string;
}) {
  const hasHistoryDraft = useHasHistoryDraft(bookingId);
  if (collapsed) {
    return (
      <aside
        data-slot="patient-rail"
        data-collapsed="true"
        aria-label="Patient intake (collapsed)"
        className="flex flex-col items-center gap-3 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) py-3.5"
      >
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="size-(--d-control-sm) p-0 rounded-(--m-radius-md) text-(--text-muted) hover:text-(--text-heading) hover:bg-(--surface-warm-soft)"
          onClick={onToggleCollapse}
          title="Expand patient intake"
          aria-label="Expand patient intake"
        >
          <PanelRightOpen className="size-4.5" />
        </Button>
        <span className="flex size-7 items-center justify-center rounded-md bg-(--surface-brand-soft) text-(--teal-800) dark:text-(--teal-300)">
          <FileText className="size-4" />
        </span>
        <span
          className="text-xs font-semibold text-(--text-muted) [writing-mode:vertical-lr] rotate-180"
        >
          Intake
        </span>
        {intake ? (
          <span
            className="size-2 rounded-full bg-(--teal-600)"
            title={`Intake: ${intake.status}`}
          />
        ) : null}
        <span className="mt-2 flex size-7 items-center justify-center rounded-md bg-(--surface-brand-soft) text-(--teal-800) dark:text-(--teal-300)">
          <History className="size-4" />
        </span>
        <span className="text-xs font-semibold text-(--text-muted) [writing-mode:vertical-lr] rotate-180">
          History
        </span>
        {hasHistoryDraft ? (
          <span className="m-caption font-bold text-(--attention-fg)" title="Past medical history: draft not saved">
            Draft
          </span>
        ) : null}
      </aside>
    );
  }

  return (
    <aside
      data-slot="patient-rail"
      aria-label="Patient intake"
      className="flex w-full flex-col overflow-hidden rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card)"
    >
      <div className="flex min-h-(--d-row) items-center justify-between border-b border-(--border-subtle) px-3.5 py-2">
        <div className="flex items-center gap-2">
          <FileText className="size-4 text-(--teal-700)" />
          <h2 className="m-label-sm text-(--text-heading)">Patient intake</h2>
          {intake ? (
            <Badge
              variant="outline"
              className="gap-1 border-(--border-default) px-1.5 py-0 text-xs font-semibold text-(--text-muted) capitalize"
            >
              <ClipboardCheck className="size-3 text-(--teal-700)" /> {intake.status}
            </Badge>
          ) : null}
        </div>
        {onToggleCollapse ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="size-(--d-control-sm) p-0 rounded-(--m-radius-md) text-(--text-muted) hover:text-(--text-heading) hover:bg-(--surface-warm-soft)"
            onClick={onToggleCollapse}
            title="Collapse intake rail"
            aria-label="Collapse intake rail"
          >
            <PanelRightClose className="size-4" />
          </Button>
        ) : null}
      </div>
      {/* First in the rail so patient uploads are seen (clinical remarks Nov 16). */}
      <LabResultsSection consultationId={consultationId} token={token} />
      {/* The chart is saved here, after the call (it was drafted in the room). */}
      {bookingId ? (
        <PatientHistoryRailSection bookingId={bookingId} intake={intake} doctorName={doctorName} />
      ) : null}
      <div className="p-3">
        <PatientDetails bookingId={bookingId} form={intake} />
      </div>
    </aside>
  );
});
