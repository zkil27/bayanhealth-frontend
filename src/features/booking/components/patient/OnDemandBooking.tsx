"use client";

import {
  ArrowRight,
  LogIn,
  Stethoscope,
  UserCog,
  Zap,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Controller, FormProvider } from "react-hook-form";
import { BookingServiceSelect } from "../BookingServiceSelect";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { BookingSummary } from "../BookingSummary";
import { BrandCtaButton, EmergencyNote } from "../BrandUI";
import { ButtonDock } from "@/components/ui/button-dock";
import { DoctorPreferences } from "./DoctorPreferences";
import {
  usePatientBookingForm,
  type BookingFormValues,
} from "../../hooks/usePatientBookingForm";
import { AnimatedFieldError } from "@/components/blocks/AnimatedFieldErrorWrapper";
import { useCreateBooking } from "../../hooks/useCreateBooking";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useIdToken } from "@/stores/useAuthStore";
import { toast } from "sonner";
import ToastForTesting from "@/components/primitives/ToastForTesting";
import { setActiveConsultation } from "@/lib/patient/activeConsultationStorage";

interface OnDemandBookingProps {
  defaultServiceType?: string | null;
}

const groupLabel =
  "flex items-center gap-2 m-label-lg text-(--text-heading)";

const cardClass =
  "rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4 sm:p-5";

/**
 * `/patient/booking/createBooking` — the on-demand intake form.
 *
 * Laid out as two columns from `lg` up: the patient's clinical preferences on
 * the left, an always-visible fee summary and the submit action on the right.
 * The single narrow centred card this replaced ran the service select, both
 * preference rows, the fee panel and the CTA down one column, which overflowed
 * a 1080p viewport and pushed the button below the fold. The two-column split
 * keeps every field and the price on screen together at 100% zoom.
 */
export function OnDemandBooking({ defaultServiceType }: OnDemandBookingProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { submit, status, error } = useCreateBooking();
  const idToken = useIdToken();
  const form = usePatientBookingForm(defaultServiceType);

  const {
    control,
    handleSubmit,
    formState: { isValid, isSubmitting },
  } = form;

  const isLoading =
    isSubmitting || form.formState.isSubmitSuccessful || status === "submitting";

  useEffect(() => {
    if (status === "error" && error && error.code !== "AUTH_REQUIRED") {
      toast.error(error.message || "Please check your information and try again.");
    }
  }, [status, error]);

  const onSubmit = async (data: BookingFormValues) => {
    if (isLoading) return;

    if (!idToken) {
      router.push(`/signIn?next=${encodeURIComponent("/patient/booking/createBooking")}`);
      return;
    }

    try {
      // This is the on-demand route (`/patient/booking/createBooking`, no doctor chosen):
      // the request is broadcast to the consult-approved pool once paid and the
      // first doctor to accept is assigned. Stated explicitly because the backend
      // defaults an absent mode to `scheduled` — which is what silently happened
      // here before, leaving the pool empty and the waiting screen unreachable.
      const createdBooking = await submit({
        serviceValue: data.serviceType,
        bookingMode: "on_demand",
      });
      setActiveConsultation({
        bookingId: createdBooking.bookingId,
        stage: "waiting_queue",
        serviceType: data.serviceType,
        status: createdBooking.status ?? "pending_payment",
      });
      void queryClient.invalidateQueries({ queryKey: ["patient-home-bookings"] });
      router.push(`/patient/booking/getBooking/${createdBooking.bookingId}`);
    } catch {
      // useCreateBooking sets status="error" and surfaces code/message.
      // Handled here so unhandled promise rejections do not trigger the Next.js runtime error overlay.
    }
  };

  return (
    <FormProvider {...form}>
      <div className="flex min-h-full w-full flex-col justify-start">
        <PatientPageHeader
          title="Consult now"
          backHref="/patient/booking"
        />

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 pt-1 sm:px-6 md:px-8 lg:mx-0 lg:grid lg:max-w-none lg:grid-cols-12 lg:items-start lg:pr-8 lg:pb-8 lg:pl-[18rem]"
        >

        {/* Left: clinical preferences. */}
        <div className={`${cardClass} space-y-4 lg:col-span-7`}>
          <Controller
            name="serviceType"
            control={control}
            render={({ field, fieldState }) => (
              <div className="flex flex-col gap-2">
                <span className={groupLabel}>
                  <Stethoscope className="size-5 text-(--status-available-fg)" />
                  Consultation service
                </span>
                <BookingServiceSelect
                  value={field.value}
                  onChange={field.onChange}
                  triggerWidth="w-full"
                />
                {fieldState.invalid && (
                  <AnimatedFieldError error={fieldState.error} />
                )}
              </div>
            )}
          />

          <div className="flex flex-col gap-3 border-t border-(--border-subtle) pt-4">
            <span className={groupLabel}>
              <UserCog className="size-5 text-(--status-available-fg)" />
              Preferences <span className="font-normal text-(--text-muted)">(optional)</span>
            </span>
            <DoctorPreferences compact />
          </div>

          {/* What "on-demand" actually means, stated where the patient reads it
              before committing — the doctor sees the intake first. */}
          <div className="flex items-start gap-2.5 rounded-(--m-radius-md) bg-(--surface-accent-soft) p-3 m-body-md text-(--status-available-fg) dark:bg-(--folk-teal-bg)">
            <Zap className="size-4 shrink-0 mt-0.5 text-(--status-available-fg)" />
            {/* No wait estimate: there is no queue or acceptance data to base one on. */}
            <span>
              The doctor will first review your profile and the symptoms you reported before letting you into the consultation room.
            </span>
          </div>
        </div>

        {/*
          Right: fee summary + action, kept in view as the left column scrolls
          (lg). On phones this column dissolves (`max-lg:contents`) so the
          button dock is the form's last child and sticks to the bottom of the
          whole screen, in the thumb zone.
        */}
        <div className="flex flex-col gap-4 max-lg:contents lg:sticky lg:top-6 lg:col-span-5">
          <div className="flex flex-col gap-3">
            <BookingSummary />
            {!idToken && (
              <div className="flex items-start gap-2.5 rounded-(--m-radius-md) border border-(--attention-border)/50 bg-(--attention-bg) p-3 m-body-sm text-(--attention-fg)">
                <LogIn className="mt-0.5 size-4 shrink-0" aria-hidden />
                <div>
                  <p className="font-semibold">Sign in required</p>
                  <p className="mt-0.5">
                    You must be signed in to confirm and join the consult queue. Submitting will take you to sign in.
                  </p>
                </div>
              </div>
            )}
          </div>

          <EmergencyNote className="lg:order-3" />

          <ButtonDock aria-label="Confirm booking" className="max-lg:mt-auto lg:order-2">
            <BrandCtaButton
              type="submit"
              size="lg"
              disabled={!isValid || isSubmitting || isLoading}
            >
              {isSubmitting ? "Joining the queue…" : "Confirm and join the queue"}
              <ArrowRight className="size-4.5" aria-hidden />
            </BrandCtaButton>
            {error && (
              <span
                role="alert"
                className="sr-only"
              >
                {error.message}
              </span>
            )}
          </ButtonDock>
        </div>
      </form>
      </div>
    </FormProvider>
  );
}
