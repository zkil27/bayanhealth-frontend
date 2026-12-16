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
        "inline-flex min-h-12 items-center justify-center gap-1.5 rounded-(--radius-pill) border px-4 py-1.5 text-sm transition-colors",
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
 * Primary teal pill CTA with the brand inset press edge. `size="lg"` is the
 * 56px Base dock button (`--m-target-lg`); the default stays at 50px.
 */
export function BrandCtaButton({
  className,
  children,
  size = "md",
  ...props
}: ComponentProps<"button"> & { size?: "md" | "lg" }) {
  return (
    <button
      className={cn(
        // `weave-cta`: the brand weave as a trim at the pill's ends (globals.css).
        "weave-cta relative inline-flex w-full items-center justify-center gap-2 rounded-(--radius-pill) px-4 py-2 text-center",
        size === "lg" ? "min-h-(--m-target-lg)" : "min-h-[50px]",
        "bg-(--action-primary) text-base font-bold text-(--action-primary-text) shadow-(--shadow-btn-inset)",
        "transition-[background-color,box-shadow,translate] duration-(--dur-fast) ease-(--ease-out) hover:bg-(--action-primary-hover)",
        // Pressed: the inset key edge collapses and the pill sinks 2px into it.
        "enabled:active:translate-y-[2px] enabled:active:bg-(--action-primary-active) enabled:active:shadow-none motion-reduce:enabled:active:translate-y-0",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        "disabled:cursor-not-allowed disabled:bg-(--gray-bg) disabled:text-(--text-subtle) disabled:shadow-none",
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
        "flex max-w-(--measure) items-start gap-2.5 rounded-(--m-radius-md) border border-(--danger-border)/50 bg-(--danger-bg) p-3 m-body-sm text-(--danger-fg)",
        className,
      )}
    >
      <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      {EMERGENCY_DISCLAIMER}
    </p>
  );
}
