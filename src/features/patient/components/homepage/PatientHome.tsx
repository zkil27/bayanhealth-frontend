"use client";

import { useMemo, type ComponentType } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  ArrowRight,
  BriefcaseMedical,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  HeartPulse,
  Info,
  Phone,
  Pill,
  ShieldAlert,
  Stethoscope,
  Video,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { StatusText } from "@/components/ui/status-text";
import { Illustration, type IllustrationName } from "@/components/primitives/Illustration";
import { cn, formatDoctorName } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { derivePatientHomeState, type PatientHomeDerivation } from "@/lib/patient/patientHomeState";
import { fetchBookingPage, type BookingListItem } from "@/features/booking/lib/api/bookingList";
import { fetchDoctorPublicProfile } from "@/features/booking/lib/api/doctors";
import { ON_DEMAND_WAIT_ESTIMATE } from "@/features/booking/constants/bookingConstants";
import { formatConsultationDateTime } from "@/lib/consultation-time";
import { BrandLinkButton, Card } from "@/components/ui/brand";
import { patientPageClass } from "@/features/patient/components/PatientPage";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { getActiveConsultation } from "@/lib/patient/activeConsultationStorage";
import { PendingLabOrders } from "./PendingLabOrders";

const CONSULT_NOW_HREF = "/patient/booking/createBooking?mode=on-demand";
const SCHEDULE_HREF = "/patient/booking/search";

type CareRow = {
  title: string;
  meta: string;
  href: string;
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
};

/**
 * The other real destinations a patient comes to Home for, one row each and
 * one URL each. The old 4×2 tile grid sent Consult, Fit to Work, Prescription
 * and Lab Review to the same on-demand URL; each row now goes somewhere
 * distinct (UI master overhaul, Phase 5).
 */
const CARE_ROWS: readonly CareRow[] = [
  {
    title: "Health records",
    meta: "Visits, documents and lab results",
    href: "/patient/health?tab=records",
    icon: HeartPulse,
  },
  {
    title: "Prescriptions",
    meta: "Medicines your doctor prescribed",
    href: "/patient/health?tab=medicines",
    icon: Pill,
  },
  {
    title: "Fit to work",
    meta: "Pre-employment, annual physical, return to work",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=fit-for-work",
    icon: BriefcaseMedical,
  },
  {
    title: "Sick leave",
    meta: "Medical certificate for work or school",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=sick-leave",
    icon: FileText,
  },
  {
    title: "Lab result review",
    meta: "Talk a lab result through with a doctor",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=teleconsult",
    icon: FlaskConical,
  },
];

/** Shown in the list only when the hero is busy with an active booking. */
const BOOK_ROWS: readonly CareRow[] = [
  {
    title: "Consult now",
    meta: ON_DEMAND_WAIT_ESTIMATE,
    href: CONSULT_NOW_HREF,
    icon: Video,
  },
  {
    title: "Schedule a visit",
    meta: "Pick a doctor and a time",
    href: SCHEDULE_HREF,
    icon: CalendarClock,
  },
];

/**
 * Unified Patient Home (`/patient`).
 *
 * Overhaul Phase 5 (2026-11-28): a quiet white header carries the greeting;
 * the teal search band, its symptom dropdown (which discarded the chosen
 * symptom) and the bell that only linked to `/patient/health` are gone. The
 * first block is the state-driven activity card; when nothing is active it
 * is the two Primary Care Cards (Consult now, solid; Schedule a visit,
 * outline). Pending lab orders surface as "Active care", then one list of
 * 48px+ rows for the other real destinations.
 */
export function PatientHome() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["patient-home-bookings", idToken],
    queryFn: () => fetchBookingPage(idToken ?? "", undefined, 20),
    enabled: !!idToken,
    staleTime: 1000 * 5,
    refetchInterval: 1000 * 15,
    refetchIntervalInBackground: true,
    refetchOnMount: "always",
    retry: false,
    throwOnError: false,
  });

  const cachedActive = useMemo(() => getActiveConsultation(), []);
  const bookings = useMemo(() => {
    const list = data?.bookings ?? [];
    if (list.length === 0 && cachedActive?.bookingId) {
      const mock: BookingListItem = {
        bookingId: cachedActive.bookingId,
        status: cachedActive.status || (cachedActive.stage === "room" ? "in_progress" : "confirmed"),
        serviceType: cachedActive.serviceType || "teleconsult",
        updatedAt: new Date(cachedActive.updatedAt).toISOString(),
      };
      return [mock];
    }
    return list;
  }, [data?.bookings, cachedActive]);

  const derivation = useMemo(
    () => derivePatientHomeState(bookings),
    [bookings],
  );

  // When the hero shows the two booking paths, the list does not repeat them.
  const heroIsIdle = !error && !isLoading && !(derivation.state !== "IDLE" && derivation.activeBooking);
  const rows = heroIsIdle ? CARE_ROWS : [...BOOK_ROWS, ...CARE_ROWS];

  return (
    <div
      data-slot="patient-home"
      className="flex w-full flex-1 flex-col justify-start"
    >
      <div data-slot="patient-home-topbar">
        <PatientPageHeader title="Hello" />
      </div>

      <div className={patientPageClass("wide", "gap-5")}>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="flex min-w-0 flex-col gap-5 lg:col-span-8">
            {error ? (
              <HomeLoadError
                error={error}
                onRetry={() => void refetch()}
                isFetching={isFetching}
              />
            ) : isLoading ? (
              <div
                data-slot="patient-home-loading"
                role="status"
                aria-label="Loading your consultations"
                className="h-44 animate-pulse rounded-(--radius-card) border border-(--border-subtle) bg-muted"
              />
            ) : (
              <section
                data-slot="patient-home-activity"
                aria-label="Your care"
                // Takes over from the loading block with a 150ms fade, no movement.
                className="animate-in duration-150 ease-(--ease-out) fade-in"
              >
                <LiveActivityCard derivation={derivation} bookings={bookings} />
              </section>
            )}

            <EmergencyNotice />

            <PendingLabOrders variant="card" />

            <section
              data-slot="patient-home-services"
              aria-labelledby="patient-home-services-heading"
              className="flex flex-col gap-2.5"
            >
              <h2
                id="patient-home-services-heading"
                className="text-[18px] font-bold tracking-[-0.01em] text-(--text-heading)"
              >
                More care
              </h2>
              <Card className="overflow-hidden">
                <ul className="divide-y divide-(--border-subtle)">
                  {rows.map((row) => (
                    <li key={row.href}>
                      <CareRowLink row={row} />
                    </li>
                  ))}
                </ul>
              </Card>
            </section>
          </div>

          <aside
            aria-label="For you"
            className="flex min-w-0 flex-col gap-2.5 lg:col-span-4"
          >
            <h2 className="text-[18px] font-bold tracking-[-0.01em] text-(--text-heading)">
              For you
            </h2>
            <Card className="flex flex-col">
              <Link
                href="/patient/health?tab=medhub"
                className="group flex min-h-16 items-start gap-3 rounded-t-(--radius-card) p-4 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-(--radius-widget) bg-(--surface-accent-soft) text-(--status-available-fg)">
                  <Stethoscope className="size-5" aria-hidden />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[16px] leading-snug font-semibold text-(--text-heading)">
                    Drinking enough water and getting rest
                  </span>
                  <span className="mt-1 block text-[14px] text-(--text-muted)">
                    2 min read · BayanHealth Clinical Team
                  </span>
                </span>
                <ChevronRight className="mt-0.5 size-5 shrink-0 text-(--text-subtle)" aria-hidden />
              </Link>
              <div className="border-t border-(--border-subtle) p-4">
                <h3 className="text-[16px] font-semibold text-(--text-heading)">
                  The BayanHealth guarantee
                </h3>
                <ul className="mt-2.5 flex flex-col gap-2 text-[15px] text-(--text-body)">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
                    <span>100% PRC-licensed doctors</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
                    <span>FDA-compliant e-prescriptions</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
                    <span>Safe and private medical records</span>
                  </li>
                </ul>
              </div>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

function CareRowLink({ row }: { row: CareRow }) {
  const Icon = row.icon;
  return (
    <Link
      href={row.href}
      className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-(--radius-widget) bg-(--surface-accent-soft) text-(--status-available-fg)">
        <Icon className="size-5" aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold text-(--text-heading)">
          {row.title}
        </span>
        <span className="block text-[14px] text-(--text-muted)">{row.meta}</span>
      </span>
      <ChevronRight className="size-5 shrink-0 text-(--text-subtle)" aria-hidden />
    </Link>
  );
}

/**
 * "Not for emergencies": a calm bordered notice with one dialable action,
 * not a full-width red slab. The wording is unchanged.
 */
function EmergencyNotice() {
  return (
    <aside
      role="note"
      aria-label="Emergency notice"
      className="flex flex-col gap-3 rounded-(--radius-card) border border-(--danger-border)/40 bg-(--surface-card) p-4 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex min-w-0 items-start gap-3">
        <ShieldAlert className="mt-0.5 size-5 shrink-0 text-(--danger-fg)" aria-hidden />
        <p className="min-w-0 text-[16px] leading-snug text-(--text-body)">
          <strong className="font-semibold text-(--danger-fg)">Not for emergencies.</strong>{" "}
          If it&apos;s urgent, call 911 or go to a hospital right away.
        </p>
      </div>
      <a
        href="tel:911"
        className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-(--radius-control-lg) border border-(--danger-border)/50 bg-(--surface-card) px-5 text-[16px] font-semibold text-(--danger-fg) transition-colors hover:bg-(--danger-bg) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
      >
        <Phone className="size-4" aria-hidden />
        Call 911
      </a>
    </aside>
  );
}

/**
 * The two booking paths, as distinct options of different weight: Consult
 * now is the solid primary, Schedule a visit is the outline second action.
 * Copy and hrefs are the ones the Book tab's chooser already uses.
 */
function PrimaryCareCards() {
  return (
    <div
      data-slot="patient-home-hero"
      data-state="IDLE"
      className="flex flex-col gap-3 sm:gap-4"
    >
      <PrimaryCareCard
        illustration="patient/consult-now"
        title="Consult now"
        blurb="We'll connect you with the first available doctor. No appointment needed."
        meta={ON_DEMAND_WAIT_ESTIMATE}
        cta={
          <BrandLinkButton
            href={CONSULT_NOW_HREF}
            size="md"
            full
            iconRight={<ArrowRight />}
            className="sm:w-auto sm:min-w-60"
          >
            Consult now
          </BrandLinkButton>
        }
        emphasis
      />
      <PrimaryCareCard
        illustration="patient/book-later"
        title="Schedule a visit"
        blurb="Search by name or specialty, check the calendar, and pick a time."
        cta={
          <BrandLinkButton
            href={SCHEDULE_HREF}
            variant="outline"
            size="md"
            full
            className="sm:w-auto sm:min-w-44"
          >
            Find a doctor
          </BrandLinkButton>
        }
      />
    </div>
  );
}

function PrimaryCareCard({
  illustration,
  title,
  blurb,
  meta,
  cta,
  emphasis,
  className,
}: {
  illustration: IllustrationName;
  title: string;
  blurb: string;
  meta?: string;
  cta: React.ReactNode;
  emphasis?: boolean;
  className?: string;
}) {
  // Consult now is the tall primary card; Schedule a visit is a compact
  // second row from `sm` up (text left, outline action right).
  return (
    <Card
      className={cn(
        "flex min-w-0 flex-col gap-4 p-4 sm:p-5",
        emphasis
          ? "border-(--action-primary)"
          : "sm:flex-row sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className={cn("flex items-start gap-3", !emphasis && "sm:flex-1 sm:items-center")}>
        <div className="min-w-0 flex-1">
          <h2
            className={cn(
              "leading-tight font-bold tracking-[-0.01em] text-(--text-heading)",
              emphasis ? "text-[22px]" : "text-[18px]",
            )}
          >
            {title}
          </h2>
          <p className="mt-1.5 text-[16px] leading-normal text-(--text-body)">
            {blurb}
          </p>
          {meta ? (
            <p className="mt-2 flex items-center gap-1.5 text-[14px] font-medium text-(--text-muted)">
              <Clock className="size-4 shrink-0" aria-hidden />
              {meta}
            </p>
          ) : null}
        </div>
        <div
          className={cn(
            "shrink-0",
            emphasis ? "w-20 sm:w-28" : "w-16 sm:order-first",
          )}
        >
          <Illustration name={illustration} size={emphasis ? "sm" : "xs"} />
        </div>
      </div>
      <div className={cn(emphasis ? "mt-auto" : "sm:shrink-0")}>{cta}</div>
    </Card>
  );
}

/**
 * Live Activity Card: displays the most relevant card based on patient's current state.
 */
function LiveActivityCard({
  derivation,
}: {
  derivation: PatientHomeDerivation;
  bookings: BookingListItem[];
}) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const active = derivation.activeBooking;
  const doctorId = active?.doctorId ?? "";

  const doctorQuery = useQuery({
    queryKey: ["doctor-public-profile", doctorId, idToken],
    queryFn: () => fetchDoctorPublicProfile(doctorId, idToken ?? ""),
    enabled: !!idToken && doctorId.length > 0,
    staleTime: 1000 * 60 * 10,
    retry: false,
    throwOnError: false,
  });

  const doctorName = doctorQuery.data?.fullName?.trim()
    ? formatDoctorName(doctorQuery.data.fullName)
    : "PRC Doctor";

  if (derivation.state === "LIVE_ROOM" && active) {
    return (
      <ActivityShell state="LIVE_ROOM" tone="live">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusText tone="success" icon={Video}>
              Live consultation
            </StatusText>
            <span className="text-[14px] font-medium text-(--status-available-fg)">
              Your room is open
            </span>
          </div>
          <h2 className="mt-2.5 text-[20px] font-bold tracking-[-0.01em] text-(--text-heading) sm:text-[22px]">
            Your consultation has started
          </h2>
          <p className="mt-1 text-[16px] text-(--text-body)">
            {doctorName} is waiting in the consultation room. Tap to go back now.
          </p>
        </div>
        <BrandLinkButton
          href={`/consultation/room/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight />}
          className="w-full shrink-0 md:w-auto"
        >
          Back to your consultation
        </BrandLinkButton>
      </ActivityShell>
    );
  }

  if (derivation.state === "ON_DEMAND_WAITING" && active) {
    const isDoctorAssigned = !!active.doctorId;
    const isRoomReady = active.status === "confirmed";

    return (
      <ActivityShell state="ON_DEMAND_WAITING" tone="live">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusText tone="success" icon={isRoomReady ? CheckCircle2 : Clock}>
              {isRoomReady ? "Room ready" : "In the queue"}
            </StatusText>
            <span className="text-[14px] font-medium text-(--status-available-fg)">
              {isDoctorAssigned ? `Assigned to ${doctorName}` : "Finding an available doctor…"}
            </span>
          </div>
          <h2 className="mt-2.5 text-[20px] font-bold tracking-[-0.01em] text-(--text-heading) sm:text-[22px]">
            {isRoomReady
              ? "Your teleconsultation is open"
              : "Your teleconsultation request is active"}
          </h2>
          <p className="mt-1 text-[16px] text-(--text-body)">
            {isRoomReady
              ? `You can now join the waiting room to talk with ${doctorName}.`
              : "Please stay on the line. We'll connect you with the first available licensed doctor."}
          </p>
        </div>
        <BrandLinkButton
          href={`/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight />}
          className="w-full shrink-0 md:w-auto"
        >
          {isRoomReady ? "Join waiting room" : "Back to consultation status"}
        </BrandLinkButton>
      </ActivityShell>
    );
  }

  if (derivation.state === "UNFINISHED_INTAKE" && active) {
    return (
      <ActivityShell state="UNFINISHED_INTAKE" tone="attention">
        <div className="min-w-0 flex-1">
          <StatusText tone="attention" icon={Clock}>
            Unfinished consultation
          </StatusText>
          <h2 className="mt-2.5 text-[20px] font-bold tracking-[-0.01em] text-(--text-heading) sm:text-[22px]">
            We still need a few details
          </h2>
          <p className="mt-1 text-[16px] text-(--text-body)">
            You started a booking. Complete the intake form or payment hold to join the doctor&apos;s queue.
          </p>
        </div>
        <BrandLinkButton
          href={`/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight />}
          className="w-full shrink-0 md:w-auto"
        >
          Continue booking
        </BrandLinkButton>
      </ActivityShell>
    );
  }

  if (derivation.state === "SCHEDULED" && active) {
    return (
      <Card
        data-slot="patient-home-hero"
        data-state="SCHEDULED"
        className="flex flex-col gap-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-(--status-available-fg)">
            <CalendarClock className="size-4" aria-hidden />
            Upcoming consultation
          </span>
          <StatusText tone="success" icon={CheckCircle2}>
            Confirmed
          </StatusText>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-[20px] font-bold tracking-[-0.01em] text-(--text-heading)">
              {doctorName}
            </h2>
            <p className="mt-0.5 text-[16px] tabular-nums text-(--text-body)">
              {formatConsultationDateTime(active.scheduledAt)}
            </p>
          </div>
          <BrandLinkButton
            href={`/patient/booking/getBooking/${active.bookingId}`}
            size="md"
            iconRight={<ArrowRight />}
            className="w-full shrink-0 sm:w-auto"
          >
            View booking
          </BrandLinkButton>
        </div>

        <p className="flex items-start gap-2 border-t border-(--border-subtle) pt-3 text-[15px] text-(--text-muted)">
          <Info className="mt-0.5 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
          <span>
            <strong className="font-semibold text-(--text-heading)">Reminder:</strong> Have photos of past prescriptions or lab results ready before the call starts.
          </span>
        </p>
      </Card>
    );
  }

  if (derivation.state === "POST_CONSULT" && active) {
    return (
      <Card
        data-slot="patient-home-hero"
        data-state="POST_CONSULT"
        className="flex flex-col gap-4 p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <StatusText tone="success" icon={CheckCircle2}>
            Consultation finished
          </StatusText>
          <span className="text-[14px] text-(--text-subtle)">Recent</span>
        </div>

        <div>
          <h2 className="text-[20px] font-bold tracking-[-0.01em] text-(--text-heading)">
            Care summary from {doctorName}
          </h2>
          <p className="mt-1 text-[16px] text-(--text-body)">
            You can now view or download your digital prescription and medical advice.
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <BrandLinkButton
            href="/patient/health?tab=records"
            size="md"
            className="sm:flex-1"
            iconRight={<ChevronRight />}
          >
            Open care kit
          </BrandLinkButton>
          <BrandLinkButton
            href={CONSULT_NOW_HREF}
            variant="outline"
            size="md"
            className="sm:flex-1"
          >
            Book again
          </BrandLinkButton>
        </div>
      </Card>
    );
  }

  // Default IDLE state: the two booking paths.
  return <PrimaryCareCards />;
}

/** The frame for the live / waiting / unfinished states: a white card with a 1px semantic edge. */
function ActivityShell({
  state,
  tone,
  children,
}: {
  state: string;
  tone: "live" | "attention";
  children: React.ReactNode;
}) {
  return (
    <Card
      data-slot="patient-home-hero"
      data-state={state}
      className={cn(
        "flex flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between",
        tone === "live" ? "border-(--action-primary)" : "border-(--attention-border)/60",
      )}
    >
      {children}
    </Card>
  );
}

/**
 * Home's error state: a visible message and a retry.
 */
function HomeLoadError({
  error,
  onRetry,
  isFetching,
}: {
  error: unknown;
  onRetry: () => void;
  isFetching: boolean;
}) {
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  return (
    <section
      data-slot="patient-home-error"
      className="flex flex-col gap-3 rounded-(--radius-card) border border-(--danger-border)/50 bg-(--danger-bg) p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircleIcon
          className="mt-0.5 size-5 shrink-0 text-(--danger-fg)"
          aria-hidden
        />
        <div className="min-w-0">
          <p className="text-[16px] font-bold text-(--danger-fg)">
            We couldn&apos;t load your consultations
          </p>
          <p className="mt-0.5 text-[16px] leading-normal text-(--danger-fg)">
            {message}
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="xl"
        onClick={onRetry}
        disabled={isFetching}
        className="self-start"
      >
        {isFetching ? (
          <>
            <Spinner className="mr-2 size-4" />
            Retrying…
          </>
        ) : (
          "Try again"
        )}
      </Button>
    </section>
  );
}
