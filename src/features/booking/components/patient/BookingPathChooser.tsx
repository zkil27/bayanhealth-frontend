"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useMemo } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  CircleCheck,
  Phone,
  ShieldAlert,
  Stethoscope,
  Zap,
} from "lucide-react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import type { IllustrationName } from "@/components/primitives/Illustration";
import { Spinner } from "@/components/ui/spinner";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn } from "@/lib/utils";
import { patientPageClass } from "@/features/patient/components/PatientPage";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { EMERGENCY_DISCLAIMER } from "../../constants/bookingConstants";
import { fetchDoctorSearch } from "../../lib/api/doctors";

const INCLUDED_POINTS = [
  "PRC-licensed physician",
  "Digital prescription (Rx)",
  "Official medical certificate",
  "Doctor care summary",
];

const SCOPE_POINTS = [
  "Treats: cough, colds, fever, rashes, refills, certification",
  "Not for: severe chest pain, stroke symptoms, or emergency trauma",
];

/**
 * `/patient/booking` — the Book tab's landing: choose how you want to be seen.
 *
 * The tab used to open the doctor directory directly under the heading "Book for
 * later", with "Consult Now" demoted to a secondary card below it. That gave the
 * tab no identity of its own — it *was* the scheduled path — while the home
 * hero already offered both paths, so the choice was made twice and owned
 * nowhere. This screen owns it: the two paths sit side by side with the actual
 * trade-off between them stated, and the directory is one tap deeper at
 * `/patient/booking/search`.
 *
 * Both cards state only what the platform knows: no wait estimate (there is no
 * queue or acceptance data to base one on), no price (clinical remarks Nov 16:
 * the fee shows once the patient picks a path — intake summary and payment —
 * so this screen reads as "what you get", not "what it costs"), and the scheduled
 * card's availability line is counted from the real doctor directory — never a
 * fabricated "3 doctors near you".
 *
 * Decluttered: no eyebrow or "Pinakamabilis" badge above the titles, no bullet
 * points that repeat the blurb, and "Prepare for your consult" moved to the
 * waiting screen, where the patient actually has time to do it.
 */
export function BookingPathChooser() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const { data, isLoading } = useQuery({
    queryKey: ["booking-path-availability", idToken],
    // The same read the directory performs, so landing here warms its cache
    // rather than costing an extra round trip on the next tap.
    queryFn: () => fetchDoctorSearch(idToken ?? "", { scheduleWindowDays: 30 }),
    enabled: !!idToken,
    staleTime: 1000 * 60 * 5,
    retry: false,
    throwOnError: false,
  });

  const availability = useMemo(() => {
    const doctors = data ?? [];
    const withSlots = doctors.filter(
      (doctor) => (doctor.scheduleSpace?.length ?? 0) > 0,
    );
    return { total: doctors.length, withSlots: withSlots.length };
  }, [data]);

  return (
    <div
      data-slot="booking-path-chooser"
      className="flex min-h-full w-full flex-col justify-start"
    >
      <PatientPageHeader title="Book a consultation" />

      <div className={patientPageClass("wide", "gap-4 sm:gap-5 pt-1 sm:pt-2")}>
        {/* Educational comparison strip from Figma O12 */}
        <div className="flex items-center gap-2.5 rounded-(--m-radius-md) bg-(--surface-accent-soft) px-3 py-2.5 m-body-md text-(--status-available-fg) dark:bg-(--folk-teal-bg)">
          <Zap className="size-4 shrink-0" aria-hidden />
          <span>
            <strong className="font-semibold">Same quality of doctor either way.</strong> The only difference is speed.
          </span>
        </div>

        <div className="flex flex-col gap-3 md:grid md:grid-cols-2 md:gap-4">
          <PathCard
            href="/patient/booking/createBooking?mode=on-demand"
            icon={<Zap />}
            illustration="patient/consult-now"
            title="Consult Now"
            blurb="We'll connect you with the first available doctor. No appointment needed."
            points={["Fill out the intake form, then wait"]}
            cta="Start intake"
            emphasis
          />

          <PathCard
            href="/patient/booking/search"
            icon={<CalendarClock />}
            illustration="patient/book-later"
            title="Book for later"
            blurb="Search by name or specialty, check the calendar, and pick a time."
            points={[
              isLoading
                ? "Checking availability…"
                : availability.withSlots > 0
                  ? `${availability.withSlots} of ${availability.total} ${
                      availability.total === 1 ? "doctor has" : "doctors have"
                    } open slots`
                  : availability.total > 0
                    ? "No open slots published right now"
                    : "Doctor directory",
            ]}
            cta="Browse doctors"
            loading={isLoading}
          />
        </div>

        {/* Clinical context and trust — Mobile Accordion vs Desktop 3-column cockpit.
            Eliminates ~300px of mobile scroll bloat while maintaining instant accessibility. */}
        <div className="md:hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card) px-4">
          <Accordion defaultValue={["included"]} className="flex w-full flex-col">
            <AccordionItem value="included" className="border-b border-(--border-subtle)">
              <AccordionTrigger className="min-h-(--m-row) items-center py-3 m-label-md text-(--text-heading) hover:no-underline [&_svg]:text-(--status-available-fg)">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="size-4 shrink-0 text-(--status-available-fg)" />
                  Basic package inclusions
                </span>
              </AccordionTrigger>
              <AccordionContent className="pt-0 pb-4 m-body-md text-(--text-muted)">
                <ul className="flex flex-col gap-1.5 pl-6">
                  {INCLUDED_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CircleCheck className="mt-1 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="scope" className="border-none">
              <AccordionTrigger className="min-h-(--m-row) items-center py-3 m-label-md text-(--text-heading) hover:no-underline [&_svg]:text-(--status-available-fg)">
                <span className="flex items-center gap-2">
                  <ShieldAlert className="size-4 shrink-0 text-(--status-available-fg)" />
                  Triage & clinical scope
                </span>
              </AccordionTrigger>
              <AccordionContent className="pt-0 pb-4 m-body-md text-(--text-muted)">
                <ul className="flex flex-col gap-1.5 pl-6">
                  {SCOPE_POINTS.map((point) => (
                    <li key={point} className="flex items-start gap-2">
                      <CircleCheck className="mt-1 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        {/* Desktop 3-column scannable grid */}
        <div className="hidden md:grid md:grid-cols-2 md:gap-4">
          <ContextCard
            icon={<CheckCircle2 />}
            title="Basic package inclusions"
            points={INCLUDED_POINTS}
          />
          <ContextCard
            icon={<ShieldAlert />}
            title="Triage & clinical scope"
            points={SCOPE_POINTS}
          />
        </div>

        <div
          data-slot="emergency-note"
          className="flex flex-col gap-3 rounded-(--m-radius-md) bg-(--danger-bg) p-3 m-body-sm text-(--danger-fg) sm:flex-row sm:items-center sm:justify-between"
        >
          <span className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
            {EMERGENCY_DISCLAIMER}
          </span>
          <a
            href="tel:911"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-(--radius-pill) bg-(--surface-card) px-5 m-label-sm text-(--danger-fg) m-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) dark:bg-(--surface-raised)"
          >
            <Phone className="size-4" aria-hidden />
            Call 911
          </a>
        </div>
      </div>
    </div>
  );
}

function ContextCard({
  icon,
  title,
  points,
}: {
  icon: React.ReactNode;
  title: string;
  points: string[];
}) {
  return (
    <div className="flex flex-col gap-2 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4">
      <p className="flex items-center gap-2 m-label-md text-(--text-heading) [&_svg]:size-4 [&_svg]:shrink-0 [&_svg]:text-(--status-available-fg)">
        {icon}
        {title}
      </p>
      <ul className="flex flex-col gap-1">
        {points.map((point) => (
          <li
            key={point}
            className="flex items-start gap-2 m-body-md text-(--text-muted)"
          >
            <CircleCheck className="mt-1 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
            {point}
          </li>
        ))}
      </ul>
    </div>
  );
}

function PathCard({
  href,
  icon,
  illustration,
  title,
  blurb,
  points,
  cta,
  emphasis,
  loading,
}: {
  href: string;
  icon: React.ReactNode;
  illustration: IllustrationName;
  title: string;
  blurb: string;
  points: string[];
  cta: string;
  emphasis?: boolean;
  loading?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        // White card surface (2026-12-14): the card had no background, so the
        // cream page and its pattern showed through and it blended into the
        // page. The grey illustration wells inside now read as wells. Consult
        // Now keeps its emphasis through the teal border and the filled button.
        "group relative flex flex-col justify-between rounded-(--m-radius-lg) border bg-(--surface-card) p-4 md:p-5 transition-[border-color,scale] duration-(--m-dur-press) active:scale-[0.99] motion-reduce:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        emphasis
          ? "border-(--action-primary)"
          : "border-(--border-subtle) hover:border-(--border-strong)",
      )}
    >
      <div className="flex flex-col gap-3">
        {/* Header row: Left has icon + eyebrow + badge (mobile) + title, Right has compact mobile illustration thumbnail */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md) [&_svg]:size-5",
                emphasis
                  ? "bg-(--action-primary) text-(--action-primary-text)"
                  : "bg-(--surface-accent-soft) text-(--status-available-fg)",
              )}
            >
              {icon}
            </span>
            <div className="min-w-0 flex-1 self-center">
              <p className="m-heading-sm text-(--text-heading)">
                {title}
              </p>
            </div>
          </div>

          {/* Compact illustration thumbnail on mobile (prevents 160px vertical bloat on phones) */}
          <div className="flex md:hidden size-14 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--surface-warm-soft) p-1 dark:bg-(--surface-raised)">
            <Illustration name={illustration} size="xs" />
          </div>
        </div>

        {/* Desktop illustration plate: spacious presentation for desktop clinical density */}
        <div className="hidden md:flex justify-center rounded-(--m-radius-md) bg-(--surface-warm-soft) py-3 dark:bg-(--surface-raised)">
          <Illustration name={illustration} size="md" />
        </div>

        <p className="m-body-md text-(--text-body)">
          {blurb}
        </p>

        <ul className="flex flex-col gap-1.5">
          {points.map((point) => (
            <li
              key={point}
              className="flex items-start gap-2 m-body-sm text-(--text-muted)"
            >
              {loading && point.endsWith("…") ? (
                <Spinner className="mt-0.5 size-4 shrink-0" />
              ) : (
                <CircleCheck className="mt-0.5 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
              )}
              <span>{point}</span>
            </li>
          ))}
        </ul>
      </div>

      <span
        className={cn(
          "mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-(--radius-pill) px-4 m-label-md font-bold transition-colors",
          emphasis
            ? "weave-cta bg-(--action-primary) text-(--action-primary-text) shadow-(--shadow-btn-inset) group-hover:bg-(--action-primary-hover)"
            : "border border-(--action-primary) text-(--status-available-fg) group-hover:bg-(--surface-accent-soft)",
        )}
      >
        {cta}
        <ArrowRight className="size-4" />
      </span>
    </Link>
  );
}

/**
 * Small print under the two cards on the directory screen, naming the other
 * path so a patient who came looking for a doctor and would rather not wait for
 * a slot is not stuck.
 */
export function OtherPathNote({
  href,
  label,
  detail,
}: {
  href: string;
  label: string;
  detail: string;
}) {
  return (
    <Link
      href={href}
      className="flex min-h-(--m-row-2line) items-center gap-4 rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card) px-4 py-3 m-press hover:border-(--border-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--folk-teal-bg) text-(--folk-teal-fg)">
        <Stethoscope className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block m-label-md text-(--text-heading)">
          {label}
        </span>
        <span className="block m-body-sm text-(--text-muted)">
          {detail}
        </span>
      </span>
      <ArrowRight className="size-5 shrink-0 text-(--text-subtle)" aria-hidden />
    </Link>
  );
}
