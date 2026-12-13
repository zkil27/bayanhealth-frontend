"use client";

import { useEffect } from "react";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface OnboardingCompleteSceneProps {
  title?: string;
  subtitle?: string;
  ctaLabel?: string;
  onContinue: () => void;
  /** Optional auto-continue delay in ms (disabled if undefined or 0). */
  autoContinueMs?: number;
  className?: string;
}

/**
 * Custom Milestone Animation #1 — Finishing Onboarding.
 *
 * Choreographs a modern Filipino Araw (sunburst) & Banderitas geometric bloom:
 * 1. Sunburst rays & geometric accent tiles expand radially and settle (no loop).
 * 2. Center Bayan Teal medallion seals in and draws its checkmark via stroke-dashoffset.
 * 3. Offers an immediate CTA so impatient or anxious users are never trapped.
 *
 * All motion uses compositor-only properties (`transform`, `opacity`, `stroke-dashoffset`)
 * and degrades to an instant settled emblem under `prefers-reduced-motion`.
 */
export function OnboardingCompleteScene({
  title = "Account verified",
  subtitle = "Maligayang pagdating sa BayanHealth! Your account is ready to use.",
  ctaLabel = "Continue to sign in",
  onContinue,
  autoContinueMs = 2400,
  className,
}: OnboardingCompleteSceneProps) {
  useEffect(() => {
    if (!autoContinueMs || autoContinueMs <= 0) return;
    const timer = window.setTimeout(onContinue, autoContinueMs);
    return () => window.clearTimeout(timer);
  }, [autoContinueMs, onContinue]);

  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="onboarding-complete-scene"
      className={cn(
        "flex w-full flex-col items-center justify-center px-4 py-6 text-center",
        className,
      )}
    >
      {/* Choreographed Araw Sunburst & Banderitas Vector Scene */}
      <div className="relative mb-5 flex size-36 items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 144 144"
          fill="none"
          className="size-full overflow-visible"
        >
          {/* Outer warm cream halo plate */}
          <circle
            cx="72"
            cy="72"
            r="58"
            fill="var(--folk-sun-bg)"
            className="origin-center animate-araw-bloom"
          />

          {/* 8 crisp Philippine Araw geometric sun rays */}
          <g className="origin-center animate-araw-bloom" style={{ animationDelay: "60ms" }}>
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => (
              <path
                key={deg}
                d="M72 10 L77 26 L72 31 L67 26 Z"
                fill={idx % 2 === 0 ? "var(--folk-sun-accent)" : "var(--folk-coral-accent)"}
                transform={`rotate(${deg} 72 72)`}
              />
            ))}
          </g>

          {/* 4 corner Banderitas / Sampaguita geometric confetti tiles that settle */}
          <polygon
            points="22,30 28,36 22,42 16,36"
            fill="var(--folk-lagoon-accent)"
            className="origin-center animate-banderitas-settle"
            style={{ animationDelay: "180ms" }}
          />
          <polygon
            points="122,28 128,34 122,40 116,34"
            fill="var(--folk-berry-accent)"
            className="origin-center animate-banderitas-settle"
            style={{ animationDelay: "230ms" }}
          />
          <circle
            cx="24"
            cy="108"
            r="5"
            fill="var(--folk-coral-accent)"
            className="origin-center animate-banderitas-settle"
            style={{ animationDelay: "280ms" }}
          />
          <path
            d="M116 112 A9 9 0 0 1 130 104 L124 116 Z"
            fill="var(--teal-400)"
            className="origin-center animate-banderitas-settle"
            style={{ animationDelay: "320ms" }}
          />

          {/* Inner Navy framing ring */}
          <circle
            cx="72"
            cy="72"
            r="38"
            fill="var(--surface-card)"
            stroke="var(--navy-700)"
            strokeWidth="2.5"
            className="origin-center animate-seal-stamp"
            style={{ animationDelay: "120ms" }}
          />

          {/* Center Bayan Teal medallion */}
          <circle
            cx="72"
            cy="72"
            r="30"
            fill="var(--action-primary)"
            className="origin-center animate-seal-stamp"
            style={{ animationDelay: "160ms" }}
          />

          {/* Stroke-drawn clinical checkmark */}
          <path
            d="M59 72.5 L68 81.5 L86 63.5"
            stroke="var(--white)"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1"
            className="animate-success-check"
          />
        </svg>
      </div>

      <h2 className="font-display text-2xl font-bold tracking-tight text-(--text-heading) animate-patient-rise">
        {title}
      </h2>
      <p
        className="mt-1.5 max-w-xs text-sm leading-relaxed text-(--text-muted) animate-patient-rise"
        style={{ animationDelay: "90ms" }}
      >
        {subtitle}
      </p>

      <div
        className="mt-5 w-full max-w-xs animate-patient-rise"
        style={{ animationDelay: "160ms" }}
      >
        <Button
          type="button"
          onClick={onContinue}
          className="h-12 w-full rounded-(--radius-pill) bg-(--action-primary) text-base font-bold text-(--action-primary-text) hover:bg-(--action-primary-hover)"
        >
          {ctaLabel}
          <ArrowRight className="ml-1.5 size-4" aria-hidden />
        </Button>
      </div>
    </div>
  );
}
