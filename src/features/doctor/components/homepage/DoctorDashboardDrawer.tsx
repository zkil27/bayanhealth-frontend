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
import { FileText, Ticket, X } from "lucide-react";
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
          // the queue row's `h-12` phone rule, so phone sizing is set here.
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-12 flex-auto px-3 text-sm sm:h-8 sm:flex-none"
          >
            <FileText className="size-3.5" aria-hidden />
            Intake
          </Button>
        }
      />

      <DrawerContent className="mx-auto w-full max-w-lg rounded-t-(--radius-canvas) border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-lg)">
        <DrawerHeader className="border-b border-(--border-subtle) bg-(--surface-card) px-5 py-3">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-(--surface-brand-soft) px-2.5 py-0.5 text-xs font-semibold text-(--text-heading)">
              <Ticket className="size-3.5" aria-hidden />
              Booking request
            </span>

            <DrawerClose
              render={
                <button
                  type="button"
                  aria-label="Close"
                  className="-mr-2 flex size-11 items-center justify-center rounded-(--radius-control) text-(--text-muted) transition-colors hover:bg-muted hover:text-(--text-heading)"
                >
                  <X className="size-5" />
                </button>
              }
            />
          </div>

          <div className="mt-2 flex items-center gap-3">
            <Avatar className="size-11">
              <AvatarImage src={patient.avatar} />
              <AvatarFallback className="font-bold">{patient.initials}</AvatarFallback>
            </Avatar>
            <div className="flex min-w-0 flex-1 flex-col">
              <DrawerTitle className="text-base font-bold text-(--text-heading) truncate">
                {patient.name}
              </DrawerTitle>
              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13px] text-(--text-muted)">
                <span className="font-medium text-(--text-heading)">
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

        <DrawerFooter className="sticky bottom-0 w-full border-t border-(--border-subtle) bg-(--surface-card) px-4 pt-3 pb-[calc(0.75rem+var(--safe-bottom-max))] sm:px-6 sm:pb-3">
          <div className="flex w-full items-center justify-between gap-3">
            <Button
              type="button"
              onClick={() => handleSendElsewhere(patient)}
              variant="outline"
              className="h-12 px-3 sm:h-9"
            >
              Send to Other Doctors
            </Button>
            <Button
              type="button"
              onClick={() => handleAccept(patient)}
              variant="primary"
              className="h-12 flex-1 sm:h-9"
            >
              Confirm &amp; Send Intake
            </Button>
          </div>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
