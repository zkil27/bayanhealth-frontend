"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronUp,
  ClipboardList,
  Clock,
  CreditCard,
  EyeOff,
  FileText,
  HeartPulse,
  MessageSquare,
  Phone,
  Stethoscope,
  Video,
} from "lucide-react";

import {
  getActiveConsultation,
  type ActiveConsultationRef,
  type ActiveConsultStage,
} from "@/lib/patient/activeConsultationStorage";
import { cn, formatDoctorName } from "@/lib/utils";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { ListGroup, ListItem } from "@/components/ui/list-item";
import { patientChromeFor } from "@/features/patient/lib/patientChrome";
import { DeviceCheckButton } from "@/features/patient/components/homepage/DeviceCheckButton";
import {
  CARE_ROUTE_STOPS,
  formatElapsedSince,
  formatServiceLabel,
  getActiveStageMeta,
} from "@/features/patient/lib/activeConsultMeta";

const STAGE_ICONS = {
  room: Video,
  waiting_queue: Stethoscope,
  payment: CreditCard,
  intake: ClipboardList,
} as const;

function resolveStageKey(
  stage: ActiveConsultStage,
  status?: string,
): keyof typeof STAGE_ICONS {
  if (stage === "room" || status === "in_progress") return "room";
  return stage;
}

/**
 * Grab / Uber / Move It–inspired Bottom Live-Activity Dock & Expandable
 * Mobile-First Consultation Sheet.
 *
 * - Collapsed: floats cleanly in the mobile thumb zone right above the lifted
 *   `NavBar` pill (and bottom-right on desktop), showing stage, doctor/service,
 *   mini 4-stop route dots, a 1-tap quick-resume button, and tap-to-expand.
 * - Expanded (`ResponsiveSheet` — Vaul bottom drawer on mobile, modal on
 *   desktop): displays the full 4-stop care route tracker, live elapsed time,
 *   doctor & service summary, quick-utility grid (Message Doctor, Booking
 *   Details, My Meds & History, Emergency 911), inline camera & audio test,
 *   and a safe "Hide bar for now" option tucked out of stray-tap range.
 */
export function ActiveConsultationBanner() {
  const [active, setActive] = useState<ActiveConsultationRef | null>(null);
  const [dismissedBookingId, setDismissedBookingId] = useState<string | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const pathname = usePathname();

  useEffect(() => {
    const sync = () => setActive(getActiveConsultation());
    sync();

    const handleActiveChange = (e: Event) => {
      const custom = e as CustomEvent<ActiveConsultationRef | null>;
      setActive(custom.detail ?? getActiveConsultation());
    };

    window.addEventListener("bayanhealth:active-consultation-change", handleActiveChange);
    window.addEventListener("storage", sync);

    return () => {
      window.removeEventListener("bayanhealth:active-consultation-change", handleActiveChange);
      window.removeEventListener("storage", sync);
    };
  }, []);

  // Calm 30-second elapsed timer tick while an active session is tracked.
  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, [active]);


  if (!active || !active.bookingId) return null;
  if (dismissedBookingId === active.bookingId) return null;

  // On phones the dock follows the tab bar (roots only); on desktop it floats
  // everywhere except the screen for this same consultation.
  const placement = patientChromeFor(pathname, active.bookingId).banner;
  if (placement === "hidden") return null;

  const isLiveRoom = active.stage === "room" || active.status === "in_progress";
  const stageMeta = getActiveStageMeta(active.stage, active.status);
  const stageKey = resolveStageKey(active.stage, active.status);
  const StageIcon = STAGE_ICONS[stageKey];
  const targetHref = isLiveRoom
    ? `/consultation/room/${encodeURIComponent(active.bookingId)}`
    : `/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`;
  const bookingDetailHref = `/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`;
  const chatHref = `/patient/chat/${encodeURIComponent(active.bookingId)}`;
  const serviceLabel = formatServiceLabel(active.serviceType);
  const doctorLabel = active.doctorName?.trim()
    ? formatDoctorName(active.doctorName)
    : null;
  const startedMs = active.startedAt
    ? Date.parse(active.startedAt) || active.updatedAt
    : active.updatedAt;
  const elapsedLabel = formatElapsedSince(startedMs, nowMs);
  const showDeviceCheck = isLiveRoom || active.stage === "waiting_queue";
  const canChatDoctor = isLiveRoom || active.stage === "waiting_queue";
  const closeSheet = () => setSheetOpen(false);

  return (
    <>
      {/* ---------------- Collapsed live-activity dock (Base floating layer) ---------------- */}
      <aside
        role="region"
        aria-label="Active consultation tracker"
        data-slot="active-consultation-banner"
        data-mobile={placement === "everywhere" ? "true" : "false"}
        className={cn(
          "fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+5.25rem)] z-40 mx-auto max-w-md",
          "lg:inset-x-auto lg:right-6 lg:bottom-6 lg:mx-0 lg:w-[408px] lg:max-w-none",
          placement === "desktop" && "max-lg:hidden",
          "animate-m-rise",
        )}
      >
        <div className="flex items-center gap-2 rounded-(--m-radius-lg) bg-(--surface-raised) p-2 text-(--text-body) shadow-(--m-elev-float) dark:border dark:border-(--border-subtle) dark:shadow-none">
          {/* Main area opens the tools sheet */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-expanded={sheetOpen}
            aria-haspopup="dialog"
            className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-(--m-radius-md) px-1.5 py-1 text-left m-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
          >
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md)",
                isLiveRoom
                  ? "bg-(--action-primary) text-(--action-primary-text)"
                  : "bg-(--folk-lagoon-bg) text-(--folk-lagoon-fg)",
              )}
            >
              <StageIcon className="size-5" aria-hidden />
            </span>

            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="truncate m-label-md text-(--text-heading)">
                {doctorLabel ? `${stageMeta.badgeLabel} · ${doctorLabel}` : stageMeta.dockTitle}
              </span>
              <span className="flex min-w-0 items-center gap-2">
                {/* Four-stop route: done, current, still to come. */}
                <span className="inline-flex shrink-0 items-center gap-1" aria-hidden="true">
                  {CARE_ROUTE_STOPS.map((stop, idx) => (
                    <span
                      key={stop.id}
                      className={cn(
                        "h-1.5 rounded-full",
                        idx === stageMeta.stepIndex
                          ? "w-4 bg-(--action-primary)"
                          : idx < stageMeta.stepIndex
                            ? "w-2 bg-(--status-available-fg)/45"
                            : "w-1.5 bg-(--border-default)",
                      )}
                    />
                  ))}
                </span>
                <span className="truncate m-body-sm text-(--text-muted)">{elapsedLabel} · Tap for tools</span>
              </span>
            </span>

            <ChevronUp className="size-5 shrink-0 text-(--text-subtle)" aria-hidden />
          </button>

          {/* One-tap primary action */}
          <Link
            href={targetHref}
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1 rounded-(--radius-pill) bg-(--action-primary) px-4 m-label-sm text-(--action-primary-text) transition-[scale,background-color] duration-(--m-dur-press) hover:bg-(--action-primary-hover) active:scale-[0.97] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
          >
            <span>{stageMeta.quickChipLabel}</span>
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      </aside>

      {/* ---------------- Expanded tools sheet (bottom drawer on phones) ---------------- */}
      <ResponsiveSheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        icon={STAGE_ICONS[stageKey]}
        iconClassName="text-(--action-primary)"
        title={stageMeta.sheetTitle}
        description={
          doctorLabel
            ? `${serviceLabel} with ${doctorLabel} · ${elapsedLabel}`
            : `${serviceLabel} · ${elapsedLabel}`
        }
        footer={
          <>
            <Link
              href={targetHref}
              onClick={closeSheet}
              className="inline-flex min-h-(--m-target-lg) w-full items-center justify-center gap-2 rounded-(--radius-pill) bg-(--action-primary) px-5 m-label-md text-(--action-primary-text) shadow-(--shadow-btn-inset) transition-[scale,background-color] duration-(--m-dur-press) hover:bg-(--action-primary-hover) active:scale-[0.98] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              <span>{stageMeta.primaryCta}</span>
              <ArrowRight className="size-4" aria-hidden />
            </Link>
            <button
              type="button"
              onClick={() => {
                setSheetOpen(false);
                setDismissedBookingId(active.bookingId);
              }}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-(--radius-pill) px-4 m-label-sm text-(--text-muted) m-press hover:text-(--text-heading) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              <EyeOff className="size-4" aria-hidden />
              Hide tracker for now
            </button>
          </>
        }
      >
        <div className="flex flex-col gap-5 pt-1">
          {/* 1. Four-stop care route. The current stop fills in once (Base progress). */}
          <section aria-label="Consultation progress" className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-(--radius-pill) bg-(--surface-accent-soft) px-2.5 py-1 m-label-sm text-(--status-available-fg)">
                <span aria-hidden className="size-1.5 rounded-full bg-(--action-primary)" />
                {stageMeta.badgeLabel}
              </span>
              <span className="inline-flex items-center gap-1 m-label-sm text-(--text-muted) tabular-nums">
                <Clock className="size-4" aria-hidden />
                {elapsedLabel}
              </span>
            </div>

            <ol className="grid grid-cols-4 gap-1.5">
              {CARE_ROUTE_STOPS.map((stop, idx) => {
                const isDone = idx < stageMeta.stepIndex;
                const isCurrent = idx === stageMeta.stepIndex;
                return (
                  <li key={stop.id} className="flex min-w-0 flex-col gap-2" aria-current={isCurrent ? "step" : undefined}>
                    <span className="relative h-1.5 w-full overflow-hidden rounded-full bg-(--border-subtle)">
                      {isDone || isCurrent ? (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute inset-0 origin-left rounded-full",
                            isDone ? "bg-(--status-available-fg)/45" : "bg-(--action-primary) animate-m-fill-x",
                          )}
                        />
                      ) : null}
                    </span>
                    <span
                      className={cn(
                        "flex min-w-0 items-center gap-1 m-caption",
                        isCurrent
                          ? "font-bold text-(--text-heading)"
                          : isDone
                            ? "text-(--status-available-fg)"
                            : "text-(--text-muted)",
                      )}
                    >
                      {isDone ? <Check className="size-3 shrink-0" aria-hidden /> : null}
                      <span className="truncate">{stop.label}</span>
                      {isDone ? <span className="sr-only"> (done)</span> : null}
                    </span>
                  </li>
                );
              })}
            </ol>

            <p className="m-body-md text-(--text-body)">{stageMeta.reassurance}</p>
          </section>

          {/* 2. Tools, as Base list rows: the whole row is the target. */}
          <ListGroup aria-label="Consultation tools">
            {canChatDoctor ? (
              <ListItem
                href={chatHref}
                onClick={closeSheet}
                icon={MessageSquare}
                iconTone="lagoon"
                label="Message doctor"
                description="Send a quick note"
              />
            ) : (
              <ListItem
                href={bookingDetailHref}
                onClick={closeSheet}
                icon={FileText}
                iconTone="lagoon"
                label="Booking status"
                description="View details"
              />
            )}
            <ListItem
              href="/patient/health"
              onClick={closeSheet}
              icon={HeartPulse}
              iconTone="coral"
              label="Meds & records"
              description="Reference during call"
            />
            {canChatDoctor ? (
              <ListItem
                href={bookingDetailHref}
                onClick={closeSheet}
                icon={FileText}
                iconTone="sun"
                label="Booking details"
                description="Summary & receipt"
              />
            ) : null}
            <ListItem
              href="tel:911"
              icon={Phone}
              iconTone="danger"
              tone="danger"
              label="Emergency 911"
              description="Urgent hospital help"
            />
          </ListGroup>

          {/* 3. Pre-call readiness: local camera and mic check */}
          {showDeviceCheck ? (
            <section aria-labelledby="active-consult-readiness" className="flex flex-col gap-2">
              <h3 id="active-consult-readiness" className="m-label-md text-(--text-heading)">
                Quick call readiness
              </h3>
              <p className="m-body-sm text-(--text-muted)">
                Make sure your camera and mic work before jumping back in, and keep photos of past prescriptions handy.
              </p>
              <DeviceCheckButton className="mt-1" />
            </section>
          ) : null}
        </div>
      </ResponsiveSheet>
    </>
  );
}
