"use client";

import { useCallback } from "react";
import { CalendarClock, FileQuestion, MessageSquare, Stethoscope } from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { Badge } from "@/components/ui/badge";
import { useAuthStore } from "@/stores/useAuthStore";

import {
  fetchBookingIntake,
  type BookingIntakeForm,
} from "../../lib/api/bookingIntake";
import type { patientBoardInfo } from "../../types/bookingBoard.types";

/**
 * What the doctor sees when deciding whether to accept a booking request.
 *
 * This panel took no props and made no request. It showed the same fabricated
 * details for every booking: `"63+ 9182758492"` wrapped in a copy control, an
 * emergency number `"63+ 9581728391"`, the literal `"PATIENT ADDRESS"`,
 * `"Tagalog | English"`, `"Preffered Name : NAME"`, and `"Messenger | Viber"`.
 * A copy-able fake phone number on a clinical screen is the worst of those — it
 * invites the doctor to act on it.
 *
 * **There is no patient contact endpoint.** The platform does not collect a
 * patient phone number, address, or emergency contact anywhere, so those fields
 * are removed rather than re-sourced — inventing them was the only way they could
 * ever have been populated.
 *
 * What IS real at this stage: the booking's service, channel, requested time, and
 * whether the patient has submitted their intake, plus the chief complaint once
 * they have. That is what the accept decision actually rests on.
 */
export function BookingRequestContent({
  patient,
}: {
  patient: patientBoardInfo;
}) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const fetcher = useCallback(
    () => fetchBookingIntake(idToken ?? "", patient.bookingId),
    [idToken, patient.bookingId],
  );

  // Base pass (CHANGELOG_UI_V5): two list groups in the sheet's own scroll.
  // The fixed-height `ScrollArea` (h-72, plus `pb-25` to clear the footer)
  // scrolled inside the drawer's scroll, so the sheet had two scrollbars.
  return (
    <div className="flex flex-col gap-4 px-4 pt-4 pb-2 md:flex-row md:items-start">
      <section aria-labelledby="booking-request-details" className="flex w-full flex-col gap-2 md:flex-1">
        <h3 id="booking-request-details" className="px-1 m-caption text-(--text-muted)">
          Booking request
        </h3>
        <ul className="flex flex-col divide-y divide-(--border-subtle) overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card)">
          <li className="flex min-h-12 items-center gap-3 px-3.5 py-2 m-body-sm text-(--text-body)">
            <Stethoscope className="size-4 shrink-0 text-(--text-muted)" aria-hidden />
            <span className="capitalize">{patient.serviceRequested.replaceAll("-", " ")}</span>
          </li>
          <li className="flex min-h-12 items-center gap-3 px-3.5 py-2 m-body-sm text-(--text-body)">
            <CalendarClock className="size-4 shrink-0 text-(--text-muted)" aria-hidden />
            <span className="tabular-nums">{new Date(patient.timestamp).toLocaleString()}</span>
          </li>
          <li className="flex min-h-10 items-center px-3.5 py-2">
            <span className="font-mono m-caption font-normal text-(--text-muted)">{patient.bookingId}</span>
          </li>
        </ul>
      </section>

      <section aria-labelledby="booking-request-intake" className="flex w-full flex-col gap-2 md:flex-1">
        <h3 id="booking-request-intake" className="px-1 m-caption text-(--text-muted)">
          Patient intake
        </h3>
        <div className="rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card) p-3.5">
          <AsyncView<BookingIntakeForm | null>
            fetcher={fetcher}
            deps={[idToken, patient.bookingId]}
            empty={<NoIntakeYet />}
          >
            {(form) => (form ? <IntakeSummary form={form} /> : <NoIntakeYet />)}
          </AsyncView>
        </div>
      </section>
    </div>
  );
}
function NoIntakeYet() {
  return (
    <div
      className="flex flex-col items-center gap-1.5 py-4 text-center"
      data-slot="booking-request-no-intake"
    >
      <FileQuestion className="size-5 text-(--text-muted)" aria-hidden />
      <p className="m-label-sm text-(--text-heading)">
        Intake not submitted yet
      </p>
      <p className="m-body-sm text-(--text-muted)">
        You can still accept and send the patient an intake link.
      </p>
    </div>
  );
}

function IntakeSummary({ form }: { form: BookingIntakeForm }) {
  const chiefComplaint = form.sections.purpose?.chiefComplaint?.trim();
  const screen = form.sections.details?.safetyScreen;
  const hasRedFlag = screen?.chestPain === true || screen?.dyspnea === true;

  return (
    <div className="flex flex-col gap-3" data-slot="booking-request-intake">
      <Badge variant="outline" className="w-fit rounded-full border-(--border-subtle) m-caption capitalize text-(--text-muted)">
        {form.status}
      </Badge>

      <div className="flex items-start gap-3">
        <MessageSquare className="mt-0.5 size-4 shrink-0 text-(--text-muted)" aria-hidden />
        <span className="m-body-md text-(--text-body) lg:m-body-sm">
          {chiefComplaint || (
            <span className="text-(--text-muted) italic">
              No chief complaint recorded
            </span>
          )}
        </span>
      </div>

      {hasRedFlag ? (
        <Badge variant="destructive" className="w-fit rounded-full bg-(--danger-bg) m-caption font-semibold text-(--danger-fg)">
          Red flag reported
        </Badge>
      ) : null}
    </div>
  );
}
