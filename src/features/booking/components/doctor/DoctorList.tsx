"use client";

import Link from "next/link";
import { ArrowRight, CalendarClock, ChevronRight, Stethoscope } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SearchDoctor } from "../../types/searchDoctors.types";

interface DoctorListProps {
  recommendedDoctors?: SearchDoctor[];
  doctors?: SearchDoctor[];
  maxDisplay?: number;
  inBookingPage?: boolean;
}

/**
 * Patient-facing doctor cards.
 *
 * Every card previously rendered ten fabricated fields, all of which fired on
 * every render because `mapDoctorToSearchDoctor` never populated them: a
 * "Featured" badge (`doctor.isFeatured ?? true`), specialty `"Cardiologist"`,
 * `"St. Luke's Medical Center · BGC"`, a bare `~ 30 km away`,
 * `"English · Filipino"`, `"Adult cardiology, heart failure, preventive care"`,
 * four-and-a-half hardcoded stars, rating `"4.9"`, `312` reviews, and `14 yrs`
 * experience.
 *
 * The data layer states outright that the platform holds none of those
 * (`lib/api/doctors.ts`: "no email, licence number, phone number, hospital,
 * distance, or rating — the platform does not hold those, so the UI must not
 * invent them"). Fabricated peer credentials are the single most damaging kind of
 * placeholder on a clinical marketplace, so the card now shows only what
 * `DoctorPublicSummary` and the schedules endpoint actually return: name,
 * specialty, and real availability.
 *
 * The "Visit Page" link also pointed at `doctor.id` — the numeric hash used for
 * React keys — instead of `doctor.doctorId`, so it never resolved to a real
 * doctor page.
 */
export function DoctorList({
  recommendedDoctors = [],
  doctors = [],
  inBookingPage = false,
}: DoctorListProps) {
  const allDoctors = [...recommendedDoctors, ...doctors];

  return (
    <div className="flex w-full flex-col gap-3">
      {inBookingPage && (
        <div className="flex min-h-12 items-end justify-between gap-3">
          <h2 className="m-heading-sm text-(--text-heading)">Doctors for you</h2>
          <Link
            href="/patient/booking/search"
            className="-mr-3 inline-flex min-h-12 items-center gap-1 rounded-(--m-radius-md) px-3 m-label-sm text-(--text-link) hover:text-(--text-link-hover)"
          >
            See all
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      )}

      {/*
        Base list rows on phones (one bordered group, the whole row is the
        target), a two-column grid of the same rows from md up. Only what
        `DoctorPublicSummary` and the schedules endpoint return is shown.
      */}
      <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {allDoctors.map((doctor) => {
          if (!doctor.doctorId || !doctor.name) return null;
          const slots = doctor.scheduleSpace ?? [];
          const hasAvailability = slots.length > 0;
          const actionLabel = hasAvailability ? "Book appointment" : "View available slots";

          return (
            <li
              key={doctor.doctorId}
              data-slot="doctor-card"
              className="flex flex-col overflow-hidden rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card)"
            >
              {/*
                One action, labelled by what the patient will actually find
                behind it: the doctor's page is a slot picker, so a doctor with
                no published slots must not be offered as "Book appointment".
              */}
              <Link
                href={`/patient/booking/doctor/${encodeURIComponent(doctor.doctorId)}`}
                aria-label={`${actionLabel}: ${doctor.name}`}
                className="flex flex-col gap-3 p-4 m-press hover:bg-(--surface-warm-soft) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring) dark:hover:bg-(--surface-raised)"
              >
                <span className="flex items-center gap-3">
                  <Avatar className="size-12 shrink-0">
                    <AvatarFallback>{initialsOf(doctor.name)}</AvatarFallback>
                  </Avatar>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="line-clamp-2 m-label-lg text-(--text-heading)">{doctor.name}</span>
                    {doctor.specialty ? (
                      <span className="flex items-center gap-1.5 m-body-sm text-(--text-muted)">
                        <Stethoscope className="size-4 shrink-0" aria-hidden />
                        {doctor.specialty}
                      </span>
                    ) : (
                      <span className="m-body-sm text-(--text-subtle) italic">Specialty not listed</span>
                    )}
                  </span>
                  <ChevronRight className="size-5 shrink-0 text-(--text-subtle)" aria-hidden />
                </span>

                <span className="flex flex-col gap-2">
                  <span className="flex items-center gap-1.5 m-body-sm text-(--text-body)">
                    <CalendarClock className="size-4 shrink-0 text-(--text-muted)" aria-hidden />
                    {doctor.nextAvailable
                      ? `Next available: ${doctor.nextAvailable}`
                      : "No published availability"}
                  </span>
                  {hasAvailability ? (
                    <span className="flex flex-wrap gap-1.5">
                      {slots.slice(0, 3).map((slot) => (
                        <span
                          key={slot}
                          className="rounded-(--m-radius-sm) bg-(--surface-accent-soft) px-2 py-1 m-caption tabular-nums text-(--status-available-fg) dark:bg-(--folk-teal-bg)"
                        >
                          {slot}
                        </span>
                      ))}
                      {slots.length > 3 ? (
                        <span className="px-1 py-1 m-caption text-(--text-muted)">+{slots.length - 3} more</span>
                      ) : null}
                    </span>
                  ) : null}
                  <span className="inline-flex items-center gap-1 m-label-sm text-(--action-primary)">
                    {actionLabel}
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </span>
              </Link>

              {/*
                A doctor with no published slots is a dead end on this path —
                offer the on-demand route rather than leaving the patient to
                bounce between profile pages hunting for a calendar.
              */}
              {!hasAvailability ? (
                <Link
                  href="/patient/booking/createBooking?mode=on-demand"
                  className="flex min-h-12 items-center justify-between gap-2 border-t border-(--border-subtle) px-4 m-label-sm text-(--status-available-fg) m-press hover:text-(--text-link-hover) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
                >
                  Consult now on-demand instead
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Initials from a real registered name; never a fixed "RX" fallback. */
function initialsOf(name: string): string {
  const parts = name
    .split(/\s+/)
    .filter((part) => /[A-Za-z]/.test(part))
    .slice(0, 2);
  const initials = parts.map((part) => part[0]?.toUpperCase() ?? "").join("");
  return initials || "—";
}
