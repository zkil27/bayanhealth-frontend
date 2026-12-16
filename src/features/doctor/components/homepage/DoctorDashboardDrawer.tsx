import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Ticket, X } from "lucide-react";
import { onAcceptBooking, patientBoardInfo } from "../../types/bookingBoard.types";
import { useState } from "react";
import { BookingRequestContent } from "./BookingRequestContent";
import { DoctorConsultationAccess } from "./DoctorConsultationAccess";
import { IssueIntakeLinkButton } from "./IssueIntakeLinkButton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { bookingServices } from "@/types/booking.types";
import { toast } from "sonner";

interface DoctorDashboardDrawerProps {
  patient: patientBoardInfo;
  onAcceptBooking: onAcceptBooking;
}

/**
 * "View" drawer for an incoming (not yet confirmed) booking request
 * (`IncomingRequestsCard`).
 *
 * Trimmed down from a drawer that used to serve three different board
 * columns via a `bookingStep` prop — "booking requests", "pending intakes",
 * and "ready intakes". The other two are gone: "pending intakes" was dead
 * code (see `IncomingRequestsCard`'s own doc for why `intakeQueueStatus`
 * never actually reaches `in_progress`), and "ready intakes" is now served by
 * `ReadyToStartCard`'s own lightweight `ViewIntakeDrawer`, which does not need
 * this component's accept/cancel machinery. What is left is exactly the
 * incoming-request case: preview the booking and its intake, confirm it, or
 * send the patient elsewhere.
 */
export function DoctorDashboardDrawer({
  patient,
  onAcceptBooking,
}: DoctorDashboardDrawerProps) {
  const [open, setOpen] = useState(false);

  const handleAccept = (patient: DoctorDashboardDrawerProps["patient"]) => {
    onAcceptBooking(patient);
  };

  const handleSendElsewhere = (patient: DoctorDashboardDrawerProps["patient"]) => {
    toast.info(`${patient.name}'s request has been sent to other doctors.`);
    setOpen(false);
  };

  const service = bookingServices.find((s) => s.value === patient.serviceRequested);

  return (
    <Drawer onOpenChange={setOpen} open={open}>
      <DrawerTrigger
        render={
          // `DrawerTrigger` stamps its own `data-slot`, which opts this out of
          // the queue row's `h-11` phone rule, so phone sizing is set here.
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-12 flex-auto rounded-(--m-radius-md) px-3 m-label-sm sm:h-(--d-control-sm) sm:flex-none"
          >
            View
          </Button>
        }
      />

      <DrawerContent className="mx-auto w-full max-w-lg rounded-t-(--m-radius-sheet) border border-(--border-subtle) bg-(--surface-card) shadow-(--m-elev-sheet)">
        {/* The drawer primitive centres header text on a vertical sheet; this
            header is a left-aligned avatar row, so the text is aligned to match. */}
        <DrawerHeader className="border-b border-(--border-subtle) bg-(--surface-card) px-5 py-3 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-(--surface-accent-soft) px-2.5 py-1 m-caption font-semibold text-(--status-available-fg)">
              <Ticket className="size-3.5" aria-hidden />
              Booking request
            </span>

            <DrawerClose
              render={
                <button
                  type="button"
                  aria-label="Close"
                  className="-mr-2 flex size-12 items-center justify-center rounded-full text-(--text-muted) transition-colors hover:bg-(--surface-warm-soft) hover:text-(--text-heading) lg:size-(--d-control-sm)"
                >
                  <X className="size-5 sm:size-4" />
                </button>
              }
            />
          </div>

          <div className="mt-2 flex items-center gap-3">
            <Avatar className="size-12 rounded-(--m-radius-md) border border-(--border-subtle)">
              <AvatarImage src={patient.avatar} />
              <AvatarFallback className="rounded-(--m-radius-md) font-bold">{patient.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <DrawerTitle className="truncate m-label-lg font-bold text-(--text-heading)">
                {patient.name}
              </DrawerTitle>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 m-body-sm text-(--text-muted)">
                <span className="font-medium text-(--teal-800)">
                  {service?.label || "General Consultation"}
                </span>
                <span className="text-(--text-subtle)">·</span>
                <span>{new Date(patient.timestamp).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </DrawerHeader>
        <div className="relative max-h-[60dvh] overflow-y-auto overscroll-contain">
          {/*
            Video call and chat entry for the assigned doctor. `ConsultationVideo`
            (inside `DoctorConsultationAccess`) requests a Join_Credential from
            `confirmed` onward — the same point the patient can already join —
            so a doctor who could only join after formally starting had no way
            to be in the room when the patient arrives.
          */}
          <DoctorConsultationAccess bookingId={patient.bookingId} />
          <BookingRequestContent patient={patient} />
          <div className="px-4 pb-6">
            <IssueIntakeLinkButton bookingId={patient.bookingId} />
          </div>
        </div>

        {/* Base dock: primary on top and full width on a phone, secondary as a
            quiet button under it; one row with the primary on the right from `sm`. */}
        <DrawerFooter className="sticky bottom-0 w-full border-t border-(--border-subtle) bg-(--surface-card) px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom-max))] sm:px-6 sm:pb-3">
          <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <Button
              type="button"
              onClick={() => handleSendElsewhere(patient)}
              variant="outline"
              size="sm"
              className="h-12 rounded-full px-4 m-label-sm sm:h-(--d-control)"
            >
              Send to other doctors
            </Button>
            <Button
              type="button"
              onClick={() => handleAccept(patient)}
              variant="primary"
              size="sm"
              className="h-14 rounded-full m-label-md font-bold sm:h-(--d-control) sm:flex-1 sm:m-label-sm"
            >
              Confirm &amp; send intake
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
