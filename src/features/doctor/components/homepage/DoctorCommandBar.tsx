"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Stethoscope } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { initialsOf, cn } from "@/lib/utils";
import { NumberTicker } from "@/components/primitives/NumberTicker";
import { createIdempotencyKeyManager } from "@/lib/idempotency";
import { useIdToken } from "@/stores/useAuthStore";
import { useMyDoctorProfile } from "@/features/doctor/hooks/useMyDoctorProfile";
import { useDoctorShiftMetrics } from "@/features/doctor/hooks/useDoctorShiftMetrics";
import { useDoctorQueueSummary } from "@/features/doctor/hooks/useDoctorQueueSummary";
import { updateDoctorProfile } from "@/features/doctor/lib/api/kyc";
import { toast } from "sonner";
import { DoctorNotification } from "../notification/DoctorNotification";

export const DOCTOR_ME_PROFILE_QUERY_KEY = "doctor-me-profile";

/**
 * The Doctor Command Bar — a unified horizontal cockpit bar mounted at the top of `/doctor`.
 *
 * Consolidates:
 * 1. Clinician Identity (avatar, name, specialty, date, and profile link).
 * 2. Master Operational Duty Switch (single source of truth for on-demand walk-in availability).
 * 3. Shift Overview Metrics Ribbon (Completed today, Live queue, Next appointment, Pending payout).
 * 4. Practice Notifications.
 *
 * This replaces the previous fragmented setup where the doctor had to look across 3 separate cards
 * (Identity card, standalone Duty card, and Shift Ledger) to see their operational state.
 */
export function DoctorCommandBar() {
  const idToken = useIdToken();
  const queryClient = useQueryClient();
  const { profile, isLoading: isProfileLoading } = useMyDoctorProfile();
  const { metrics, completedToday, isLoading: metricsLoading } = useDoctorShiftMetrics();
  const { totalActive, isLoading: queueLoading } = useDoctorQueueSummary();

  const keyRef = useRef(createIdempotencyKeyManager());

  const name = profile?.fullName?.trim() || "Doctor";
  const specialty = profile?.specialty?.trim();
  const isOnDuty = profile?.onDemandAvailable ?? false;
  const isShiftLoading = Boolean(idToken && (metricsLoading || queueLoading));

  const [todayLabel, setTodayLabel] = useState<string | null>(null);
  useEffect(() => {
    const now = new Date();
    const weekday = now.toLocaleDateString("en-US", { weekday: "short" });
    const date = now.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTodayLabel(`${weekday} · ${date}`);
  }, []);

  const toggle = useMutation({
    mutationFn: async (next: boolean) => {
      if (!idToken || !profile) throw new Error("Your profile hasn't loaded yet.");
      await updateDoctorProfile(
        idToken,
        {
          fullName: profile.fullName,
          licenseNumber: profile.licenseNumber,
          ...(profile.specialty ? { specialty: profile.specialty } : {}),
          ...(profile.phoneNumber ? { phoneNumber: profile.phoneNumber } : {}),
          ...(profile.bio ? { bio: profile.bio } : {}),
          onDemandAvailable: next,
        },
        keyRef.current.current(),
      );
      keyRef.current.reset();
    },
    onSuccess: (_data, variables) => {
      toast.success(
        variables
          ? "You are now on-duty and accepting walk-ins."
          : "You are now offline. Walk-ins paused.",
      );
      void queryClient.invalidateQueries({ queryKey: [DOCTOR_ME_PROFILE_QUERY_KEY] });
    },
    onError: (err) => {
      toast.error(err instanceof Error ? err.message : "Couldn't update your duty status.");
    },
  });

  const nextAppointmentLabel = metrics.nextAppointment
    ? new Date(metrics.nextAppointment.scheduledAt).toLocaleTimeString(undefined, {
        hour: "numeric",
        minute: "2-digit",
      })
    : "None today";

  return (
    <header
      data-slot="doctor-command-bar"
      aria-label="Doctor Command Center"
      className="flex flex-col gap-4 rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) p-4 shadow-(--shadow-card)"
    >
      {/* Top Row: Identity + Master Duty Switch + Notifications */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        {/* Clinician Identity */}
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/doctor/profile"
            aria-label="Open your profile"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-(--surface-brand) text-sm font-bold text-(--text-on-brand) transition-colors hover:bg-(--navy-800) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
          >
            {initialsOf(name, "Dr")}
          </Link>

          <div className="flex min-w-0 flex-col gap-0.5">
            <h1 className="truncate text-lg leading-tight font-bold text-(--text-heading)">
              {isProfileLoading ? (
                <span className="inline-block h-5 w-32 animate-pulse rounded-(--radius-md) bg-muted" />
              ) : (
                `Dr. ${name.replace(/^dr\.?\s*/i, "")}`
              )}
            </h1>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[13px] text-(--text-muted)">
              {specialty ? (
                <span className="flex items-center gap-1 font-medium">
                  <Stethoscope className="size-3.5 text-(--text-subtle)" aria-hidden />
                  {specialty}
                </span>
              ) : null}
              {specialty && todayLabel ? (
                <span aria-hidden className="text-(--text-subtle)">
                  ·
                </span>
              ) : null}
              <span className="tabular-nums">{todayLabel ?? " "}</span>
              {/* Phones reach Profile from the avatar and the bottom nav; a 16px-tall text link here was a second, untappable door. */}
              <Link
                href="/doctor/profile"
                className="hidden items-center gap-1 font-semibold text-(--text-link) hover:underline md:inline-flex"
              >
                Profile <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>

        {/* Duty Status Capsule & Quick Actions */}
        {/* Full width on phones: the duty switch is the most consequential control on the screen, not a corner chip. */}
        <div className="flex w-full items-center gap-2 md:w-auto">
          {/* Master Duty Switch Capsule */}
          <div
            className={cn(
              "flex min-h-14 flex-1 items-center justify-between gap-4 rounded-(--radius-control-lg) border px-3.5 py-2 transition-colors md:min-h-11 md:flex-none md:justify-start",
              isOnDuty
                ? "border-(--status-available-fg)/30 bg-(--status-available-bg)"
                : "border-(--border-default) bg-(--surface-card)",
            )}
          >
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5 text-sm font-semibold">
                <span
                  aria-hidden
                  className={cn(
                    "size-2 rounded-full",
                    isOnDuty ? "bg-(--status-available-fg)" : "bg-(--gray-fg)",
                  )}
                />
                <span className={isOnDuty ? "text-(--status-available-fg)" : "text-(--text-heading)"}>
                  {isOnDuty ? "On-duty" : "Offline"}
                </span>
              </div>
              <span className="text-xs text-(--text-muted)">
                {isOnDuty ? "Accepting walk-ins" : "Walk-ins paused"}
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isOnDuty}
              aria-label={isOnDuty ? "Go offline" : "Go on-duty"}
              disabled={toggle.isPending || !profile}
              onClick={() => toggle.mutate(!isOnDuty)}
              className={cn(
                // `before:` widens the hit area to 48px around the 44×24 track without changing how it looks.
                "relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors before:absolute before:-inset-x-1 before:-inset-y-3 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) disabled:cursor-not-allowed disabled:opacity-60",
                isOnDuty ? "bg-(--status-available-fg)" : "bg-(--gray-fg)",
              )}
            >
              <span
                aria-hidden
                className={cn(
                  "pointer-events-none inline-block size-5 translate-x-0 rounded-full bg-(--surface-raised) shadow-sm transition-transform",
                  isOnDuty && "translate-x-5",
                )}
              />
            </button>
          </div>

          {/* Notification Center */}
          <div className="flex size-14 shrink-0 items-center justify-center rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) text-(--text-body) transition-colors hover:bg-(--action-secondary-hover-surface) md:size-11 [&_svg]:size-4.5">
            <DoctorNotification />
          </div>
        </div>
      </div>

      {/* Bottom Row: Shift Overview Metrics Ribbon */}
      <dl
        data-slot="doctor-shift-metrics"
        className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-(--border-subtle) pt-3 sm:grid-cols-4"
      >
        <StatCell label="Completed today" loading={isShiftLoading}>
          <NumberTicker value={completedToday} />
        </StatCell>
        <StatCell
          label="Live queue"
          loading={isShiftLoading}
          tone={totalActive > 0 ? "brand" : "default"}
        >
          <NumberTicker value={totalActive} />
        </StatCell>
        <StatCell label="Next appointment" loading={isShiftLoading} small={!metrics.nextAppointment}>
          {nextAppointmentLabel}
        </StatCell>
        <StatCell label="Pending payout" loading={isShiftLoading}>
          <NumberTicker value={metrics.pendingPayout} prefix="₱" />
        </StatCell>
      </dl>
    </header>
  );
}

/**
 * One cell of the metrics ribbon: a 12px label over an 18–20px tabular value.
 * No box per cell; on `sm` and up a 1px rule separates the four columns.
 */
function StatCell({
  label,
  children,
  loading,
  tone = "default",
  small = false,
}: {
  label: string;
  children: React.ReactNode;
  loading: boolean;
  tone?: "default" | "brand";
  small?: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 sm:border-l sm:border-(--border-subtle) sm:pl-4 sm:first:border-l-0 sm:first:pl-0">
      <dt className="text-xs font-medium text-(--text-muted)">{label}</dt>
      {loading ? (
        <dd aria-hidden className="h-6 w-12 animate-pulse rounded-(--radius-md) bg-muted" />
      ) : (
        <dd
          className={cn(
            "flex min-h-6 items-center tabular-nums",
            small
              ? "text-sm font-semibold text-(--text-muted)"
              : cn(
                  "text-lg leading-none font-bold md:text-xl",
                  tone === "brand" ? "text-(--status-available-fg)" : "text-(--text-heading)",
                ),
          )}
        >
          {children}
        </dd>
      )}
    </div>
  );
}
