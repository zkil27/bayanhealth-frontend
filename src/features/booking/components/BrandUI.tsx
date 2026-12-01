"use client";

import { TriangleAlert } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EMERGENCY_DISCLAIMER } from "../constants/bookingConstants";

/**
 * Shared visual primitives for the patient booking flow, styled to the
 * BayanHealth brand tokens (see styles/bayanhealth-tokens.css). These replace
 * the ad-hoc gray/white styling the booking screens used before the Figma
 * "Userflows" redesign (O1–O8). Behaviour lives in the calling components;
 * these are presentation only.
 */

/**
 * Pill toggle used for the doctor gender / language preference rows. Renders a
 * `<button type="button">`; the caller owns selection state.
 */
export function TogglePill({
  selected,
  icon,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { selected?: boolean; icon?: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      data-selected={selected ? "" : undefined}
      className={cn(
        // A selectable chip, so it keeps the pill (DESIGN.md "Chips").
        "inline-flex min-h-12 items-center justify-center gap-1.5 rounded-(--radius-pill) border px-4 py-1.5 text-[15px] transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        selected
          ? "border-(--action-primary) bg-(--surface-accent-soft) font-bold text-(--status-available-fg)"
          : "border-(--border-default) bg-(--surface-card) font-semibold text-(--text-body) hover:bg-(--action-secondary-hover-surface)",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}

/**
 * Full-width primary CTA for the patient booking and intake flows. Same look
 * as `ui/button` primary at patient size (DESIGN.md "Buttons"): flat Action
 * Teal, 10px corners, 1px press sink. The pill shape and inset key edge are
 * retired (overhaul 2026-11-28).
 */
export function BrandCtaButton({
  className,
  children,
  ...props
}: ComponentProps<"button">) {
  return (
    <button
      className={cn(
        "relative inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-(--radius-control-lg) px-4 py-2 text-center",
        "bg-(--action-primary) text-[16px] font-semibold text-(--action-primary-text)",
        "transition-[background-color,translate] duration-(--dur-fast) ease-(--ease-out) hover:bg-(--action-primary-hover)",
        "enabled:active:translate-y-px enabled:active:bg-(--action-primary-active) motion-reduce:enabled:active:translate-y-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        "disabled:cursor-not-allowed disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/**
 * The standardised teleconsult emergency disclaimer.
 *
 * Identical in treatment to the landing page's hero notice (same danger
 * tokens, same bordered box, same icon), so the warning a visitor reads before
 * signing up is the warning they keep seeing inside the product.
 *
 * It is a notice, not a banner. The loud full-width red card it replaces on
 * `/patient/booking` read as an offer of emergency care ("Urgent Care · 24/7 Available
 * · Need Immediate Assistance?") rather than a warning that the platform is not
 * for it. One component, so the copy and the tone cannot drift per screen.
 */
export function EmergencyNote({ className }: { className?: string }) {
  return (
    <p
      data-slot="emergency-note"
      className={cn(
        // Calm bordered notice: white surface, a soft danger edge and icon.
        "flex max-w-(--measure) items-start gap-2.5 rounded-(--radius-card) border border-(--danger-border)/40 bg-(--surface-card) p-3.5 text-[15px] leading-snug text-(--text-body)",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0 text-(--danger-fg)" aria-hidden />
      {EMERGENCY_DISCLAIMER}
    </p>
  );
}
