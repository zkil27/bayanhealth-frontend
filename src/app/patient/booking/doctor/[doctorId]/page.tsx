"use client";

import { useCallback, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";

import { Stethoscope } from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { ButtonDock } from "@/components/ui/button-dock";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { BrandCtaButton, EmergencyNote } from "@/features/booking/components/BrandUI";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  fetchDoctorDetail,
  type DoctorDetailData,
  type BackendSlot,
} from "@/features/booking/lib/api/doctors";
import { selectableSlots } from "@/features/booking/lib/slotTime";

export default function DoctorDetailPage({
  params,
}: {
  params: Promise<{ doctorId: string }>;
}) {
  const { doctorId } = use(params);
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const router = useRouter();

  const fetcher = useCallback(
    () => fetchDoctorDetail(doctorId, idToken ?? ""),
    [doctorId, idToken],
  );

  return (
    <AsyncView<DoctorDetailData>
      fetcher={fetcher}
      deps={[doctorId, idToken]}
      loading={<DoctorDetailLoading />}
      className="flex min-h-full flex-1 flex-col"
    >
      {(data) => (
        <DoctorDetailContent
          data={data}
          selectedSlotId={selectedSlotId}
          onSlotSelect={setSelectedSlotId}
          onBook={() => {
            if (selectedSlotId) {
              router.push(
                `/patient/booking/createBooking/${doctorId}?slotId=${selectedSlotId}`,
              );
            }
          }}
        />
      )}
    </AsyncView>
  );
}

/**
 * The header used to render `ID: {doctorId.slice(-6).toUpperCase()}` beneath the
 * doctor's name. That value is the last six characters of the doctor's Cognito
 * `sub` — meaningless to a patient, and an internal identifier the UI has no
 * reason to disclose. The row was removed rather than relabelled: there is no
 * patient-facing doctor identifier on the platform to show in its place.
 * `doctorId` is still used by the page for fetching and for the booking route,
 * just never as human-facing content.
 *
 * Patient mobile layer (CHANGELOG_UI_V5 2026-12-13): slots are grouped by day
 * as a grid of 48px time chips, and "Book appointment" lives in the bottom
 * button dock with the picked time above it, so the next step is always in
 * the thumb zone however long the slot list is.
 */
function DoctorDetailContent({
  data,
  selectedSlotId,
  onSlotSelect,
  onBook,
}: {
  data: DoctorDetailData;
  selectedSlotId: string | null;
  onSlotSelect: (slotId: string | null) => void;
  onBook: () => void;
}) {
  // `status === "available"` is necessary but not sufficient: a 09:00 slot is
  // still `available` at 15:00 the same day, and the backend now refuses a slot
  // that has already started with `409 SLOT_UNAVAILABLE`. Offering one would fail
  // at the last step of the booking flow, so past slots are not offered.
  const availableSlots = selectableSlots(data.slots);
  const byDate = groupByDate(availableSlots);
  const selected = availableSlots.find((slot) => slot.slotId === selectedSlotId) ?? null;

  return (
    <div className="flex min-h-full w-full flex-col justify-start">
      {/*
       * Back to the directory, not to `/patient/booking` — that is the path chooser
       * now, and a patient who has drilled into a doctor came from the search
       * results and expects to land back among them.
       */}
      <PatientPageHeader
        title={data.profile.fullName}
        backHref="/patient/booking/search"
      />

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 pt-1 sm:px-6 md:px-8 lg:mx-0 lg:max-w-none lg:pr-8 lg:pl-[18rem]">
        {data.profile.specialty ? (
          <p className="-mt-3 flex items-center gap-1.5 m-body-md text-(--text-muted)">
            <Stethoscope className="size-4 shrink-0" aria-hidden />
            {data.profile.specialty}
          </p>
        ) : null}

        <section aria-labelledby="doctor-slots-title" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <h2 id="doctor-slots-title" className="m-heading-sm text-(--text-heading)">
              Available time slots
            </h2>
            <p className="m-body-md text-(--text-muted)">
              Pick a time and this booking goes straight to {data.profile.fullName}.
            </p>
          </div>

          {availableSlots.length === 0 ? (
            <p className="rounded-(--m-radius-md) bg-(--surface-sunken) p-4 m-body-md text-(--text-muted) dark:bg-(--surface-raised)">
              No available slots — check back later
            </p>
          ) : (
            <div className="flex flex-col gap-5">
              {byDate.map(([date, slots]) => (
                <div key={date} role="group" aria-label={date} className="flex flex-col gap-2">
                  <h3 className="m-label-md text-(--text-heading) tabular-nums">{date}</h3>
                  <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                    {slots.map((slot) => (
                      <SlotButton
                        key={slot.slotId}
                        slot={slot}
                        isSelected={selectedSlotId === slot.slotId}
                        onSelect={() =>
                          onSlotSelect(
                            selectedSlotId === slot.slotId ? null : slot.slotId,
                          )
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <EmergencyNote />

        {/* Phones: push the dock to the bottom on short slot lists. */}
        <div className="flex-1 lg:hidden" />

        {availableSlots.length > 0 ? (
          <ButtonDock
            aria-label="Book this doctor"
            summary={
              <span className="m-body-sm text-(--text-muted)" aria-live="polite">
                {selected ? (
                  <>
                    Selected:{" "}
                    <span className="m-label-sm tabular-nums text-(--text-heading)">
                      {selected.date} · {selected.startTime}
                    </span>
                  </>
                ) : (
                  "Pick a time to continue"
                )}
              </span>
            }
          >
            <BrandCtaButton
              type="button"
              size="lg"
              onClick={onBook}
              disabled={selectedSlotId === null}
              className="lg:max-w-sm"
            >
              Book appointment
            </BrandCtaButton>
          </ButtonDock>
        ) : (
          <div className="h-6" />
        )}
      </div>
    </div>
  );
}

/** Slots in order, grouped under their date (dates as the backend gives them). */
function groupByDate(slots: BackendSlot[]): [string, BackendSlot[]][] {
  const groups = new Map<string, BackendSlot[]>();
  for (const slot of [...slots].sort((a, b) =>
    `${a.date}T${a.startTime}`.localeCompare(`${b.date}T${b.startTime}`),
  )) {
    const list = groups.get(slot.date) ?? [];
    list.push(slot);
    groups.set(slot.date, list);
  }
  return [...groups.entries()];
}

function SlotButton({
  slot,
  isSelected,
  onSelect,
}: {
  slot: BackendSlot;
  isSelected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isSelected}
      aria-label={`${slot.date} at ${slot.startTime}`}
      className={cn(
        "min-h-12 rounded-(--m-radius-md) border px-2 m-label-md tabular-nums transition-[background-color,border-color,scale] duration-(--m-dur-press) active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        isSelected
          ? "border-(--action-primary) bg-(--action-primary) text-(--action-primary-text)"
          : "border-(--border-default) bg-(--surface-card) text-(--text-heading) hover:border-(--border-strong)",
      )}
    >
      {slot.startTime}
    </button>
  );
}

/** Loading shape for the doctor page: header line, a day, a row of time chips. */
function DoctorDetailLoading() {
  return (
    <div role="status" aria-label="Loading doctor" className="flex flex-col gap-5 px-4 pt-[calc(env(safe-area-inset-top,0px)+4.5rem)] sm:px-6 lg:pl-[18rem]">
      <Skeleton variant="shimmer" className="h-9 w-3/4" />
      <Skeleton variant="shimmer" className="h-5 w-1/3" />
      <Skeleton variant="shimmer" className="mt-4 h-6 w-1/2" />
      <div className="grid grid-cols-3 gap-2">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} variant="shimmer" className="h-12 rounded-(--m-radius-md)" />
        ))}
      </div>
    </div>
  );
}
