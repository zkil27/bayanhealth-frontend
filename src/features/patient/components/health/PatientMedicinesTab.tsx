"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { FileText } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Card, SectionLabel } from "@/components/ui/brand";
import { useAuthStore } from "@/stores/useAuthStore";
import { formatConsultationDateTime } from "@/lib/consultation-time";
import {
  fetchMyMedications,
  type PatientMedicationLine,
} from "@/features/patient/lib/api/patientMedications";
import { groupByMonth, occurredAtMs } from "@/features/patient/lib/health/recordsModel";
import { HealthDrawer } from "./HealthDrawer";
import { PrescriptionDrawerContent } from "./HealthDrawerContent";
import { LoadError, LoadingRows, NoMatches } from "./healthStates";

/**
 * The Medicines tab — the Figma S2 "Gamot" tab, previously declared
 * unbuildable because `/v1/drugs/*` is doctor/admin-only. That reasoning
 * missed the endpoint this reads: `GET /v1/patients/me/medications`
 * aggregates every released prescription line the patient's consultations
 * have produced.
 *
 * `fetchMyMedications`'s own contract is explicit that there is no "active"
 * flag and no days-remaining in the source — this reads as "what was
 * prescribed, and when", never as a current list a pharmacy can act on.
 */
export function PatientMedicinesTab({ query }: { query: string }) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["patient-medications", idToken],
    queryFn: () => fetchMyMedications(idToken ?? ""),
    enabled: !!idToken,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerConsultationId, setDrawerConsultationId] = useState<string | null>(null);
  const openDrawer = (consultationId: string) => {
    setDrawerConsultationId(consultationId);
    setDrawerOpen(true);
  };

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const lines = data ?? [];
    if (!needle) return lines;
    return lines.filter((line) =>
      `${line.genericName} ${line.instructions}`.toLowerCase().includes(needle),
    );
  }, [data, query]);

  const groups = useMemo(
    () => groupByMonth(filtered, (line) => occurredAtMs(line.releasedAt)),
    [filtered],
  );

  if (isLoading) return <LoadingRows label="Loading your medicines…" />;
  if (error) {
    return <LoadError error={error} onRetry={() => void refetch()} isFetching={isFetching} />;
  }

  if ((data ?? []).length === 0) {
    return (
      <Empty data-slot="patient-health-medicines-empty">
        <EmptyHeader>
          <EmptyMedia variant="illustration">
            <Illustration name="patient/no-medicines" size="md" />
          </EmptyMedia>
          <EmptyTitle>No medicines on record</EmptyTitle>
          <EmptyDescription>
            Whatever a doctor prescribes during a consultation appears here, with
            the date it was released.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  if (groups.length === 0) return <NoMatches />;

  return (
    <div data-slot="patient-health-medicines" className="flex flex-col gap-4">
      {groups.map(({ label, items }) => (
        <div key={label} className="flex flex-col gap-2.5">
          <SectionLabel className="pt-1">{label}</SectionLabel>
          {/* One card per month with divided rows, not a wall of cards. */}
          <Card className="divide-y divide-(--border-subtle) overflow-hidden">
            {items.map((line, index) => (
              <MedicineRow
                key={`${line.consultationId}-${line.genericName}-${index}`}
                line={line}
                onView={() => openDrawer(line.consultationId)}
              />
            ))}
          </Card>
        </div>
      ))}

      <HealthDrawer open={drawerOpen} onOpenChange={setDrawerOpen} title="Your prescription">
        {drawerConsultationId ? (
          <PrescriptionDrawerContent consultationId={drawerConsultationId} />
        ) : null}
      </HealthDrawer>
    </div>
  );
}

function MedicineRow({
  line,
  onView,
}: {
  line: PatientMedicationLine;
  onView: () => void;
}) {
  return (
    <div data-slot="patient-health-medicine" className="p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 flex-1">
          <p className="text-[16px] font-semibold text-(--text-heading) break-words">
            {line.genericName}
            {line.dose ? ` — ${line.dose}` : ""}
          </p>
          <p className="mt-0.5 text-[15px] text-(--text-body)">
            {[line.route, line.frequency, line.duration].filter(Boolean).join(" · ")}
          </p>
          {line.instructions ? (
            <p className="mt-1 text-[15px] text-(--text-muted)">{line.instructions}</p>
          ) : null}
          <p className="mt-1.5 text-[14px] tabular-nums text-(--text-subtle)">
            Prescribed {formatConsultationDateTime(line.releasedAt)}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="xl"
          onClick={onView}
          className="w-full shrink-0 sm:w-auto"
        >
          <FileText aria-hidden />
          View prescription
        </Button>
      </div>
    </div>
  );
}
