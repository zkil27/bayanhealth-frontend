import type { CSSProperties } from "react";

import { usePlayOnce } from "@/hooks/use-motion-moment";

/**
 * Returns subtle play-once staggered entrance props for patient portal cards
 * and service tiles. Built on `usePlayOnce` so a section animates calmly on
 * its first appearance in a tab session and never replays annoyingly when
 * navigating back.
 */
export function usePatientStaggerProps(
  momentKey: string,
  index: number,
  stepMs = 40,
): { className: string; style?: CSSProperties } {
  const shouldPlay = usePlayOnce(`reveal:${momentKey}`);
  if (!shouldPlay) {
    return { className: "" };
  }
  const delay = computeStaggerDelayMs(index, stepMs);
  return {
    className: "animate-patient-rise",
    style: delay > 0 ? { animationDelay: `${delay}ms` } : undefined,
  };
}

/**
 * Pure helper for deterministic stagger delay calculation (tested independently
 * of React hooks). Caps delay at 8 steps (320ms at 40ms/step) so below-the-fold
 * cards never feel sluggish.
 */
export function computeStaggerDelayMs(index: number, stepMs = 40): number {
  const clamped = Math.max(0, Math.min(Math.floor(index), 8));
  return clamped * Math.max(0, stepMs);
}
