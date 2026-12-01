"use client";

import { memo, useState } from "react";
import {
  CircleAlert,
  ClipboardCheck,
  ClipboardList,
  FileText,
  FlaskConical,
  History,
  PanelRightClose,
  PanelRightOpen,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { BookingIntakeForm } from "@/features/doctor/lib/api/bookingIntake";

import { PatientHistoryRailSection } from "../patientHistory/PatientHistoryRailSection";
import { useHasHistoryDraft } from "../../hooks/usePatientHistory";
import { LabResultsSection } from "./LabResultsSection";
import { PatientDetails } from "./PatientDetails";

type RailTab = "intake" | "chart" | "labs";

const TRIGGER =
  "h-full flex-1 gap-1.5 rounded-md px-2 text-xs font-semibold text-(--text-muted) hover:text-(--text-heading) data-active:bg-(--surface-card) data-active:text-(--text-heading) data-active:shadow-(--shadow-card) data-active:hover:text-(--text-heading) dark:data-active:bg-(--surface-card) dark:data-active:text-(--text-heading)";

/**
 * Sticky, scan-first patient context for the post-consult doctor workspace.
 *
 * One view at a time, `Intake | Chart | Labs`, instead of the lab list, the
 * whole chart and the intake stacked open together (about seven open blocks
 * beside the SOAP note, with allergies repeated in three of them). Every tab
 * stays mounted: the chart keeps an open section editor and its draft across
 * a tab switch, and the lab list keeps loading in the background so the Labs
 * tab can say when an upload is waiting for review.
 */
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
  const [tab, setTab] = useState<RailTab>("intake");
  const showLabs = Boolean(consultationId && token);

  if (collapsed) {
    return (
      <aside
        data-slot="patient-rail"
        data-collapsed="true"
        aria-label="Patient intake (collapsed)"
        className="flex flex-col items-center gap-3 rounded-xl border border-(--border-subtle) bg-(--surface-card) py-3.5 shadow-(--shadow-card)"
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          className="text-(--text-muted) hover:text-(--text-heading)"
          onClick={onToggleCollapse}
          title="Expand patient intake"
          aria-label="Expand patient intake"
        >
          <PanelRightOpen className="size-4.5" />
        </Button>
        <span className="flex size-7 items-center justify-center rounded-md bg-(--surface-brand-soft) text-(--text-heading)">
          <FileText className="size-4" aria-hidden />
        </span>
        <span
          className="text-xs font-semibold text-(--text-muted) [writing-mode:vertical-lr] rotate-180"
        >
          Intake
        </span>
        {intake ? (
          <span
            className="size-2 rounded-full bg-(--action-primary)"
            title={`Intake: ${intake.status}`}
          />
        ) : null}
        <span className="mt-2 flex size-7 items-center justify-center rounded-md bg-(--surface-brand-soft) text-(--text-heading)">
          <History className="size-4" aria-hidden />
        </span>
        <span className="text-xs font-semibold text-(--text-muted) [writing-mode:vertical-lr] rotate-180">
          History
        </span>
        {hasHistoryDraft ? (
          <span className="text-xs font-bold text-(--attention-fg)" title="Past medical history: draft not saved">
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
      className="group/rail flex w-full flex-col overflow-hidden rounded-xl border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)"
    >
      <div className="flex items-center justify-between gap-2 border-b border-(--border-subtle) px-3.5 py-2">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="text-sm font-bold text-(--text-heading)">Patient</h2>
          {intake ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-(--text-muted) capitalize">
              <ClipboardCheck className="size-3.5 shrink-0" aria-hidden />
              Intake {intake.status}
            </span>
          ) : null}
        </div>
        {onToggleCollapse ? (
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            className="text-(--text-muted) hover:text-(--text-heading)"
            onClick={onToggleCollapse}
            title="Collapse intake rail"
            aria-label="Collapse intake rail"
          >
            <PanelRightClose className="size-4" />
          </Button>
        ) : null}
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as RailTab)} className="gap-0">
        <div className="border-b border-(--border-subtle) px-3 py-2">
          <TabsList
            aria-label="Patient context"
            className="h-9 w-full gap-1 rounded-lg bg-(--surface-sunken) p-1 group-data-horizontal/tabs:h-9"
          >
            <TabsTrigger value="intake" className={TRIGGER}>
              <ClipboardList className="size-3.5" aria-hidden />
              Intake
            </TabsTrigger>
            {bookingId ? (
              <TabsTrigger value="chart" className={TRIGGER}>
                <History className="size-3.5" aria-hidden />
                Chart
                {hasHistoryDraft ? (
                  <>
                    <CircleAlert className="size-3.5 text-(--attention-fg)" aria-hidden />
                    <span className="sr-only">(draft not saved)</span>
                  </>
                ) : null}
              </TabsTrigger>
            ) : null}
            {showLabs ? (
              <TabsTrigger value="labs" className={TRIGGER}>
                <FlaskConical className="size-3.5" aria-hidden />
                Labs
                {/* Shown when the (always mounted) lab list reports an upload waiting for review. */}
                <span className="hidden items-center group-has-[[data-slot=rail-lab-results][data-needs-review=true]]/rail:inline-flex">
                  <CircleAlert className="size-3.5 text-(--attention-fg)" aria-hidden />
                  <span className="sr-only">(upload needs your review)</span>
                </span>
              </TabsTrigger>
            ) : null}
          </TabsList>
        </div>

        <TabsContent value="intake" keepMounted className="p-3">
          <PatientDetails bookingId={bookingId} form={intake} />
        </TabsContent>

        {/* The chart is saved here, after the call (it was drafted in the room).
            Kept mounted so an open section editor and its draft survive a tab switch. */}
        {bookingId ? (
          <TabsContent value="chart" keepMounted>
            <PatientHistoryRailSection bookingId={bookingId} intake={intake} doctorName={doctorName} />
          </TabsContent>
        ) : null}

        {showLabs ? (
          <TabsContent value="labs" keepMounted>
            <LabResultsSection consultationId={consultationId} token={token} />
          </TabsContent>
        ) : null}
      </Tabs>
    </aside>
  );
});
