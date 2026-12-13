"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface IntakeProcessingSceneProps {
  /** `processing` plays the rhythmic 2x2 tile weave; `complete` snaps to the sealed brief. */
  status: "processing" | "complete";
  className?: string;
}

const PROCESSING_MESSAGES = [
  "Securing your intake answers…",
  "Organizing symptoms for your doctor…",
  "Preparing your clinical summary…",
] as const;

/**
 * Custom Milestone Animation #2 — Processing & Submitting Intake.
 *
 * - Processing: Four Filipino geometric partition tiles (Araw Sun, Alon Wave,
 *   Dahon Leaf, Care Cross) rhythmically weave and interlock while showing
 *   honest clinical stage labels.
 * - Complete: Tiles lock into a unified Bayan Teal & Navy Care Brief seal,
 *   a subtle Araw ring blooms once, and a checkmark draws cleanly.
 */
export function IntakeProcessingScene({
  status,
  className,
}: IntakeProcessingSceneProps) {
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    if (status !== "processing") return;
    const id = window.setInterval(() => {
      setStepIdx((prev) => (prev + 1) % PROCESSING_MESSAGES.length);
    }, 1500);
    return () => window.clearInterval(id);
  }, [status]);

  const isComplete = status === "complete";

  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="intake-processing-scene"
      data-status={status}
      className={cn(
        "flex flex-col items-center justify-center rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) px-6 py-10 text-center shadow-(--shadow-card)",
        className,
      )}
    >
      <div className="relative mb-5 flex size-28 items-center justify-center">
        {isComplete ? (
          <svg
            aria-hidden="true"
            viewBox="0 0 112 112"
            fill="none"
            className="size-full overflow-visible"
          >
            {/* Expanding Araw ring */}
            <circle
              cx="56"
              cy="56"
              r="48"
              fill="var(--folk-teal-bg)"
              className="origin-center animate-araw-bloom"
            />
            <g className="origin-center animate-araw-bloom" style={{ animationDelay: "50ms" }}>
              {[0, 60, 120, 180, 240, 300].map((deg, idx) => (
                <polygon
                  key={deg}
                  points="56,6 60,15 56,19 52,15"
                  fill={idx % 2 === 0 ? "var(--folk-sun-accent)" : "var(--folk-coral-accent)"}
                  transform={`rotate(${deg} 56 56)`}
                />
              ))}
            </g>

            {/* Unified Care Brief shield/card */}
            <rect
              x="24"
              y="22"
              width="64"
              height="68"
              rx="16"
              fill="var(--action-primary)"
              stroke="var(--navy-700)"
              strokeWidth="2.5"
              className="origin-center animate-seal-stamp"
            />
            {/* Small gold geometric corner tab */}
            <path
              d="M68 22 H72 C80.837 22 88 29.163 88 38 V42 H68 V22 Z"
              fill="var(--folk-sun-accent)"
              className="origin-center animate-seal-stamp"
            />
            {/* Drawn check */}
            <path
              d="M42 57.5 L52 67.5 L71 48.5"
              stroke="var(--white)"
              strokeWidth="4.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              pathLength={1}
              strokeDasharray="1"
              className="animate-success-check"
            />
          </svg>
        ) : (
          <svg
            aria-hidden="true"
            viewBox="0 0 96 96"
            fill="none"
            className="size-24"
          >
            {/* Tile 1 (Top-Left): Araw Sun in Gold + Coral */}
            <g className="origin-[24px_24px] animate-tile-weave" style={{ animationDelay: "0ms" }}>
              <rect x="4" y="4" width="40" height="40" rx="10" fill="var(--folk-sun-accent)" />
              <path d="M4 44 A30 30 0 0 1 34 14 L34 44 Z" fill="var(--folk-coral-accent)" />
              <circle cx="22" cy="30" r="6" fill="var(--cream-100)" />
            </g>

            {/* Tile 2 (Top-Right): Alon Wave in Lagoon + Navy */}
            <g className="origin-[72px_24px] animate-tile-weave" style={{ animationDelay: "220ms" }}>
              <rect x="52" y="4" width="40" height="40" rx="10" fill="var(--folk-lagoon-accent)" />
              <path d="M52 44 A20 20 0 0 1 92 44 Z" fill="var(--navy-700)" />
              <path d="M62 44 A10 10 0 0 1 82 44 Z" fill="var(--cream-100)" />
            </g>

            {/* Tile 3 (Bottom-Left): Sampaguita Care Cross in Navy + Cream */}
            <g className="origin-[24px_72px] animate-tile-weave" style={{ animationDelay: "440ms" }}>
              <rect x="4" y="52" width="40" height="40" rx="10" fill="var(--navy-700)" />
              <rect x="20" y="61" width="8" height="22" rx="3" fill="var(--cream-100)" />
              <rect x="13" y="68" width="22" height="8" rx="3" fill="var(--cream-100)" />
              <circle cx="24" cy="72" r="3" fill="var(--folk-sun-accent)" />
            </g>

            {/* Tile 4 (Bottom-Right): Dahon Diamond in Teal + Berry */}
            <g className="origin-[72px_72px] animate-tile-weave" style={{ animationDelay: "660ms" }}>
              <rect x="52" y="52" width="40" height="40" rx="10" fill="var(--teal-700)" />
              <polygon points="72,58 84,72 72,86 60,72" fill="var(--teal-200)" />
              <circle cx="72" cy="72" r="4.5" fill="var(--navy-700)" />
            </g>
          </svg>
        )}
      </div>

      <h2 className="font-display text-lg font-bold text-(--text-heading) sm:text-xl">
        {isComplete ? "Intake received" : "Sending your intake"}
      </h2>
      <p
        key={isComplete ? "complete" : stepIdx}
        className="mt-1.5 max-w-xs text-sm text-(--text-muted) animate-patient-rise"
      >
        {isComplete
          ? "Your clinical summary is ready for your doctor."
          : PROCESSING_MESSAGES[stepIdx]}
      </p>
    </div>
  );
}
