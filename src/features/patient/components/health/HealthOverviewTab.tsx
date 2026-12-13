"use client";

import { useQuery } from "@tanstack/react-query";

import { NONE_OPTION } from "@/features/booking/constants/bookingConstants";
import { useAuthStore, useUserId } from "@/stores/useAuthStore";
import { useProfile } from "@/hooks/useProfile";
import { CalendarClock, Pill } from "lucide-react";

import { Chip } from "@/features/patient/components/redesign/primitives";
import { ListGroup, ListItem, SectionHeader } from "@/components/ui/list-item";
import { ListItemSkeleton, Skeleton } from "@/components/ui/skeleton";
import { fetchBookingPage } from "@/features/booking/lib/api/bookingList";
import {
  fetchMyMedications,
  type PatientMedicationLine,
} from "@/features/patient/lib/api/patientMedications";
import {
  fetchMyFollowUps,
  type FollowUpRecommendation,
} from "@/features/patient/lib/api/patientFollowUps";
import { MyMedicalHistoryCard } from "@/features/patient/components/health/MyMedicalHistoryCard";
import { CarePlanPanel } from "@/features/patient/components/homepage/CarePlanPanel";
import { DailyTipCard } from "@/features/patient/components/homepage/DailyTipCard";
import { completedForDashboard } from "@/lib/patient/patientHomeState";
import { formatConsultationDateTime } from "@/lib/consultation-time";

/** Bookings fetched per page — Overview only ever needs the first one. */
const PAGE_SIZE = 20;

/**
 * The Health page's identity: not a duplicate of Home's "what's next", but the
 * patient's own record read at a glance — who they are (blood type, height,
 * weight, allergies), what they're taking, and when they're due back. Every
 * value here maps to a real, already-contracted endpoint (ADR-20260806-02);
 * an unset field renders "Not set" or is simply omitted, never guessed.
 */
export function HealthOverviewTab() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const userId = useUserId();

  // Own cache key, distinct from the Records tab's `useInfiniteQuery` below:
  // React Query stores an infinite query's data as `{ pages, pageParams }`, so
  // a plain `useQuery` sharing that key would seed the cache with a bare
  // `BookingPage` instead — the first tab mounted "wins" the key, and whichever
  // hook reads it second crashes reading `.pages.length` off the wrong shape.
  const bookingsQuery = useQuery({
    queryKey: ["patient-health-bookings-overview", idToken],
    queryFn: () => fetchBookingPage(idToken ?? "", undefined, PAGE_SIZE),
    enabled: !!idToken,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });
  const latestCompleted = completedForDashboard(bookingsQuery.data?.bookings ?? [])[0];

  const { profile, isLoading: profileLoading } = useProfile(userId);

  // Shared with `MedicationsPanel` on Home — same key, same plain `useQuery`,
  // so no collision and no duplicate request when both screens are warm.
  const medicationsQuery = useQuery({
    queryKey: ["patient-medications", idToken],
    queryFn: () => fetchMyMedications(idToken ?? ""),
    enabled: !!idToken,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });

  const followUpsQuery = useQuery({
    queryKey: ["patient-follow-ups", idToken],
    queryFn: () => fetchMyFollowUps(idToken ?? ""),
    enabled: !!idToken,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });

  return (
    <div
      data-slot="patient-health-overview"
      className="grid w-full min-w-0 content-start gap-8 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_20rem] xl:grid-cols-[minmax(0,1fr)_22rem]"
    >
      <div className="flex min-w-0 flex-col gap-8 [&>*]:flex-none">
        <HealthIdentityCard profile={profile} isLoading={profileLoading} />
        <MyMedicalHistoryCard />
        <NextFollowUpCard followUps={followUpsQuery.data} />
        {/* Wrapped: the panel is `h-full` for Home's equal-height grid; here it sizes to its content. */}
        <div><CarePlanPanel booking={latestCompleted} /></div>
      </div>
      <div className="flex min-w-0 flex-col gap-8 [&>*]:flex-none">
        <MedicinesSummaryCard medications={medicationsQuery.data} isLoading={medicationsQuery.isPending} />
        <div><DailyTipCard /></div>
      </div>
    </div>
  );
}

/** Strip any unit the patient typed, so the strip renders one consistently. */
function numeric(value: string | undefined): string | undefined {
  const v = value?.trim();
  if (!v) return undefined;
  const match = v.match(/[\d.]+/);
  return match ? match[0] : v;
}

/** Whole years between `dateOfBirth` and today, or undefined if unset/unparseable. */
function ageFromDateOfBirth(dateOfBirth: string | undefined): number | undefined {
  const v = dateOfBirth?.trim();
  if (!v) return undefined;
  const dob = new Date(v);
  if (Number.isNaN(dob.getTime())) return undefined;
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const monthsShort = now.getMonth() - dob.getMonth();
  if (monthsShort < 0 || (monthsShort === 0 && now.getDate() < dob.getDate())) age -= 1;
  return age >= 0 ? age : undefined;
}

/**
 * Patient mobile layer (Base): the Overview is sections on the page, not a
 * stack of same-weight cards. Health identity is a flat stat strip; follow-up
 * and medicines are list rows under section headers. Only the daily tip and
 * the medical-history card keep a card surface.
 */
function HealthIdentityCard({
  profile,
  isLoading,
}: {
  profile?: { dateOfBirth: string; bloodType: string; height: string; weight: string; allergens: string[]; otherAllergens: string };
  isLoading: boolean;
}) {
  const age = ageFromDateOfBirth(profile?.dateOfBirth);
  const height = numeric(profile?.height);
  const weight = numeric(profile?.weight);
  const bloodType = profile?.bloodType?.trim() || undefined;

  // Per `useProfile`'s own rule: an empty list is "not answered yet", and
  // `["None"]` is the patient's own assertion of no known allergies — the two
  // must never read the same way.
  const rawAllergens = profile?.allergens ?? [];
  const hasNoKnownAllergies = rawAllergens.length === 1 && rawAllergens[0] === NONE_OPTION;
  const namedAllergens = hasNoKnownAllergies
    ? []
    : [
        ...rawAllergens.filter((a) => a !== NONE_OPTION),
        ...(profile?.otherAllergens?.trim() ? [profile.otherAllergens.trim()] : []),
      ];

  const stats: { label: string; value?: string | number; unit?: string }[] = [
    { label: "Age", value: age, unit: age !== undefined ? "yrs" : undefined },
    { label: "Blood type", value: bloodType },
    { label: "Height", value: height, unit: height !== undefined ? "cm" : undefined },
    { label: "Weight", value: weight, unit: weight !== undefined ? "kg" : undefined },
  ];

  return (
    <section data-slot="patient-health-identity" aria-labelledby="health-identity-title" className="flex flex-col gap-3">
      <SectionHeader id="health-identity-title" title="Health identity" className="min-h-0" />
      {isLoading ? (
        <div className="grid grid-cols-4 gap-px overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle)" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} variant="shimmer" className="h-18 rounded-none" />
          ))}
        </div>
      ) : (
        <>
          {/* One strip, four cells, hairline dividers. Unset reads "Not set". */}
          <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--border-subtle) min-[380px]:grid-cols-4 md:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex min-w-0 flex-col gap-0.5 bg-(--surface-card) px-3 py-3">
                <dt className="m-caption text-(--text-muted)">{stat.label}</dt>
                <dd className="truncate tabular-nums">
                  {stat.value !== undefined ? (
                    <>
                      <span className="m-label-lg text-(--text-heading)">{stat.value}</span>
                      {stat.unit ? <span className="ml-0.5 m-body-sm text-(--text-muted)">{stat.unit}</span> : null}
                    </>
                  ) : (
                    <span className="m-body-sm text-(--text-subtle)">Not set</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {hasNoKnownAllergies ? (
            <p className="m-label-sm text-(--status-available-fg)">No known allergies</p>
          ) : namedAllergens.length > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="m-label-sm text-(--text-heading)">Allergies:</span>
              {namedAllergens.map((allergen) => (
                <Chip key={allergen} tone="neutral">
                  {allergen}
                </Chip>
              ))}
            </div>
          ) : null}
        </>
      )}
    </section>
  );
}

function NextFollowUpCard({ followUps }: { followUps?: FollowUpRecommendation[] }) {
  // The list is already soonest-first and already excludes long-overdue
  // prompts (`fetchMyFollowUps`'s own contract) — nothing to sort or filter.
  const next = followUps?.[0];
  // Nothing to say when there's no follow-up due; a dashboard card stating
  // "no follow-up" invites worry over a state that is simply the default.
  if (!next) return null;

  return (
    <section data-slot="patient-health-next-followup" aria-labelledby="health-followup-title" className="flex flex-col gap-3">
      <SectionHeader id="health-followup-title" title="Next follow-up" className="min-h-0" />
      <ListGroup aria-labelledby="health-followup-title">
        <ListItem
          icon={CalendarClock}
          iconTone="sun"
          label={<span className="break-words">{formatTargetDate(next.targetDate)}</span>}
          description={next.reason ? <span className="break-words">{next.reason}</span> : undefined}
        />
      </ListGroup>
    </section>
  );
}

function formatTargetDate(targetDate: string): string {
  const date = new Date(`${targetDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return targetDate;
  return `Come back by ${date.toLocaleDateString(undefined, { dateStyle: "medium" })}`;
}

function MedicinesSummaryCard({
  medications,
  isLoading,
}: {
  medications?: PatientMedicationLine[];
  isLoading: boolean;
}) {
  // Newest release first — the same "what was prescribed, and when" reading
  // the Medicines tab uses; there is no "active" flag in the source
  // (`patientMedications.ts`'s own contract), so this never claims currency.
  const top = [...(medications ?? [])]
    .sort((a, b) => new Date(b.releasedAt).getTime() - new Date(a.releasedAt).getTime())
    .slice(0, 3);

  return (
    <section data-slot="patient-health-medicines-summary" aria-labelledby="health-medicines-title" className="flex flex-col gap-3">
      <SectionHeader
        id="health-medicines-title"
        as="h3"
        title="Prescribed"
        action={{ label: "All medicines", href: "/patient/health?tab=medicines" }}
        className="min-h-0"
      />

      {isLoading ? (
        <div className="overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card)">
          <ListItemSkeleton />
          <ListItemSkeleton />
        </div>
      ) : top.length === 0 ? (
        <p className="rounded-(--m-radius-md) bg-(--surface-sunken) p-4 m-body-sm text-(--text-muted) dark:bg-(--surface-raised)">
          Nothing on record yet — this fills in once a doctor prescribes something.
        </p>
      ) : (
        <ListGroup aria-labelledby="health-medicines-title">
          {top.map((line, index) => (
            <ListItem
              key={`${line.consultationId}-${line.genericName}-${index}`}
              icon={Pill}
              iconTone="lagoon"
              label={
                <span className="block truncate">
                  {line.genericName}
                  {line.dose ? ` — ${line.dose}` : ""}
                </span>
              }
              description={
                <span className="block truncate">
                  {[line.frequency, formatConsultationDateTime(line.releasedAt)].filter(Boolean).join(" · ")}
                </span>
              }
            />
          ))}
        </ListGroup>
      )}
    </section>
  );
}
