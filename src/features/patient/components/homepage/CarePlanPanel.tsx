"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ClipboardList, TriangleAlert } from "lucide-react";

import { useAuthStore } from "@/stores/useAuthStore";
import type { BookingListItem } from "@/features/booking/lib/api/bookingList";
import { fetchDoctorPublicProfile } from "@/features/booking/lib/api/doctors";
import { assignedDoctorLabel } from "@/features/booking/lib/doctorLabels";
import {
  fetchReleasedPatientEducation,
  groupSectionsByHeading,
} from "@/features/consultation/lib/api/patientEducation";

import { HomePanel } from "./HomePanel";
import { PendingLabOrders } from "./PendingLabOrders";

/**
 * Home's "Latest care plan" panel: the doctor's released guidance for the most
 * recent finished consultation, condensed to what a patient scans on the home
 * screen — the topics covered and the warning signs to act on.
 *
 * Everything here is a real read of `getReleasedPatientEducation`, the patient's
 * one CDS route. It returns nothing until a physician releases the article, so
 * the panel has three honest states: no finished consultation yet, a finished
 * consultation whose guidance is not released, and released guidance. No
 * diagnosis is shown — no patient-facing read carries one — and the warning
 * signs are the physician's own words from `payload.warningSigns`, not a
 * template.
 *
 * The full article (every section in full, both languages where bilingual) is on
 * the booking's detail page; this panel links there rather than reproducing it.
 */
export function CarePlanPanel({ booking }: { booking?: BookingListItem }) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const consultationId = booking?.consultationId ?? "";
  const doctorId = booking?.doctorId ?? "";

  const educationQuery = useQuery({
    queryKey: ["released-patient-education", consultationId, idToken],
    queryFn: () => fetchReleasedPatientEducation(idToken ?? "", consultationId),
    enabled: !!idToken && consultationId.length > 0,
    staleTime: 1000 * 60 * 5,
    retry: false,
    throwOnError: false,
  });

  const doctorQuery = useQuery({
    queryKey: ["doctor-public-profile", doctorId, idToken],
    queryFn: () => fetchDoctorPublicProfile(doctorId, idToken ?? ""),
    enabled: !!idToken && doctorId.length > 0,
    staleTime: 1000 * 60 * 10,
    retry: false,
    throwOnError: false,
  });

  const education = educationQuery.data ?? null;
  const doctorLabel = assignedDoctorLabel(doctorQuery.data?.fullName, doctorId);

  // No finished consultation to draw a plan from.
  const noConsult = !booking || !consultationId;
  // A finished consultation, but nothing released (yet, or ever).
  const awaitingRelease =
    !noConsult && !educationQuery.isPending && education === null;

  const headings = education
    ? groupSectionsByHeading(education.payload.sections)
        .map((section) => section.heading)
        .slice(0, 4)
    : [];

  return (
    <HomePanel
      slot="patient-home-care-plan"
      title="Latest care plan"
      // Overhaul Phase 5: a normal white card. Care violet is the icon accent
      // only, no longer a full violet fill behind the whole panel.
      icon={<ClipboardList aria-hidden className="text-(--widget-care-fg)" />}
      framed
      isLoading={!noConsult && educationQuery.isPending}
    >
      {/* Compact single rows, matching `HomePanel`'s empty state — a new
          account shows several of these at once, and a column of centred
          dashed boxes reads as breakage rather than as an empty record. */}
      {noConsult ? (
        <div className="flex flex-col gap-2 rounded-(--radius-widget) border border-dashed border-(--border-default) px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-1.5">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <TriangleAlert
              strokeWidth={1.5}
              aria-hidden
              className="size-4 shrink-0 text-(--text-subtle)"
            />
            <p className="min-w-0 text-[15px] leading-snug text-(--text-muted)">
              No care plan yet — this fills in after your first consultation.
            </p>
          </div>
          <Link
            href="/patient/health"
            className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[15px] font-semibold text-(--text-link) transition-colors hover:text-(--text-link-hover)"
          >
            Health record
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : awaitingRelease ? (
        <div className="flex flex-col gap-2 rounded-(--radius-widget) border border-dashed border-(--border-default) px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-x-3 sm:gap-y-1.5">
          <p className="min-w-0 flex-1 text-[15px] leading-snug text-(--text-muted)">
            Your doctor hasn&apos;t published guidance for your last visit yet.
          </p>
          <Link
            href={`/patient/booking/getBooking/${encodeURIComponent(booking!.bookingId)}`}
            className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[15px] font-semibold text-(--text-link) transition-colors hover:text-(--text-link-hover)"
          >
            Open consultation
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : education ? (
        <div className="flex flex-1 flex-col gap-3 min-w-0">
          <div className="min-w-0">
            <p className="text-[14px] font-medium text-(--text-muted)">
              From {doctorLabel}
              {" · "}
              {formatReleasedAt(education.releasedAt)}
            </p>
            <p className="mt-0.5 text-[16px] leading-snug font-semibold text-(--text-heading) break-words">
              {education.payload.title}
            </p>
          </div>

          {headings.length > 0 ? (
            <ul className="flex flex-col gap-1">
              {headings.map((heading) => (
                <li
                  key={heading}
                  className="flex items-start gap-2 text-[15px] leading-snug text-(--text-body)"
                >
                  <span
                    aria-hidden
                    className="mt-2 size-1.5 shrink-0 rounded-full bg-(--widget-care-border)"
                  />
                  {heading}
                </li>
              ))}
            </ul>
          ) : null}

          {education.payload.warningSigns.length > 0 ? (
            <div className="border-t border-(--border-subtle) pt-3">
              <p className="flex items-center gap-1.5 text-[15px] font-semibold text-(--danger-fg)">
                <TriangleAlert className="size-4 shrink-0" aria-hidden />
                See a doctor urgently if:
              </p>
              <ul className="mt-1.5 flex list-disc flex-col gap-1 pl-6 marker:text-(--danger-fg)">
                {education.payload.warningSigns.slice(0, 3).map((sign) => (
                  <li
                    key={sign}
                    className="text-[15px] leading-snug text-(--text-body)"
                  >
                    {sign}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Link
            href={`/patient/booking/getBooking/${encodeURIComponent(booking!.bookingId)}`}
            className="mt-auto inline-flex min-h-11 items-center gap-1 self-start text-[15px] font-semibold text-(--text-link) hover:text-(--text-link-hover) hover:underline"
          >
            Read full care plan
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      ) : null}

      <PendingLabOrders />
    </HomePanel>
  );
}

function formatReleasedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString(undefined, { dateStyle: "medium" });
}
