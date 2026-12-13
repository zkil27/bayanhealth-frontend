"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface MedicalFileHandoffSceneProps {
  mode: "sending" | "delivered";
  title?: string;
  subtitle?: string;
  compact?: boolean;
  className?: string;
}

/**
 * Custom Milestone Animation #3 — Handing Off Medical Files.
 *
 * Used when a patient uploads lab results to their doctor or when clinical
 * documents (Rx, med cert, care kit) are released/handed off.
 *
 * - `sending`: A crisp medical document sheet glides upward into an open
 *   Navy-and-Teal Care Folder (`animate-file-glide`).
 * - `delivered`: The folder flap closes (`animate-folder-close`), a warm
 *   Gold/Coral Araw seal stamps onto the corner (`animate-seal-stamp`), and
 *   a clinical check draws cleanly (`animate-check-draw`).
 */
export function MedicalFileHandoffScene({
  mode,
  title,
  subtitle,
  compact = false,
  className,
}: MedicalFileHandoffSceneProps) {
  const isDelivered = mode === "delivered";
  const resolvedTitle =
    title ?? (isDelivered ? "Medical file handed off" : "Sending medical file…");
  const resolvedSubtitle =
    subtitle ??
    (isDelivered
      ? "Safely delivered to your care folder for review."
      : "Encrypting and attaching your document…");

  if (compact) {
    return (
      <div
        role="status"
        aria-live="polite"
        data-slot="medical-file-handoff-compact"
        data-mode={mode}
        className={cn(
          "inline-flex items-center gap-2.5 rounded-(--radius-pill) border border-(--folk-teal-border) bg-(--folk-teal-bg) px-3 py-1.5 text-xs font-semibold text-(--folk-teal-fg)",
          className,
        )}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          fill="none"
          className="size-6 shrink-0"
        >
          {/* Mini Care Folder */}
          <path
            d="M4 11 C4 9.343 5.343 8 7 8 H14 L17 11 H29 C30.657 11 32 12.343 32 14 V27 C32 28.657 30.657 30 29 30 H7 C5.343 30 4 28.657 4 27 V11 Z"
            fill="var(--navy-700)"
          />
          {isDelivered ? (
            <>
              <circle
                cx="26"
                cy="24"
                r="7.5"
                fill="var(--folk-sun-accent)"
                className="origin-center animate-seal-stamp"
              />
              <path
                d="M22.5 24 L25 26.5 L29.5 21.5"
                stroke="var(--folk-on-sun)"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                className="animate-check-draw"
              />
            </>
          ) : (
            <rect
              x="11"
              y="12"
              width="14"
              height="12"
              rx="2"
              fill="var(--cream-100)"
              className="animate-file-glide"
            />
          )}
        </svg>
        <span>{resolvedTitle}</span>
      </div>
    );
  }

  return (
    <div
      role="status"
      aria-live="polite"
      data-slot="medical-file-handoff"
      data-mode={mode}
      className={cn(
        "flex flex-col items-center justify-center text-center",
        className,
      )}
    >
      <div className="relative mb-4 flex size-32 items-center justify-center">
        <svg
          aria-hidden="true"
          viewBox="0 0 128 128"
          fill="none"
          className="size-full overflow-visible"
        >
          {/* Warm circular ground */}
          <circle
            cx="64"
            cy="68"
            r="48"
            fill="var(--folk-lagoon-bg)"
            className="origin-center animate-araw-bloom"
          />

          {/* Folder back */}
          <path
            d="M22 48 C22 43.582 25.582 40 30 40 H52 L60 48 H98 C102.418 48 106 51.582 106 56 V96 C106 100.418 102.418 104 98 104 H30 C25.582 104 22 100.418 22 96 V48 Z"
            fill="var(--navy-700)"
          />

          {/* Gliding clinical file sheet */}
          <g className={isDelivered ? "opacity-90" : "animate-file-glide"}>
            <rect
              x="38"
              y={isDelivered ? "36" : "30"}
              width="52"
              height="46"
              rx="8"
              fill="var(--surface-card)"
              stroke="var(--border-default)"
              strokeWidth="2"
            />
            {/* Geometric mini-banner on the clinical file */}
            <rect x="44" y={isDelivered ? "42" : "36"} width="14" height="5" rx="2.5" fill="var(--teal-700)" />
            <rect x="61" y={isDelivered ? "42" : "36"} width="10" height="5" rx="2.5" fill="var(--folk-coral-accent)" />
            <rect x="74" y={isDelivered ? "42" : "36"} width="10" height="5" rx="2.5" fill="var(--folk-sun-accent)" />
            <rect x="44" y={isDelivered ? "52" : "46"} width="38" height="4" rx="2" fill="var(--ink-300)" />
            <rect x="44" y={isDelivered ? "60" : "54"} width="28" height="4" rx="2" fill="var(--ink-200)" />
          </g>

          {/* Folder front pocket with Filipino geometric trim */}
          <path
            d="M22 60 H106 V96 C106 100.418 102.418 104 98 104 H30 C25.582 104 22 100.418 22 96 V60 Z"
            fill="var(--action-primary)"
            className={cn(isDelivered && "origin-bottom animate-folder-close")}
          />
          {/* Scalloped Alon decorative pocket stripe */}
          <path
            d="M22 104 A21 21 0 0 1 64 104 Z"
            fill="var(--teal-800)"
            opacity="0.45"
          />
          <path
            d="M64 104 A21 21 0 0 1 106 104 Z"
            fill="var(--folk-lagoon-accent)"
            opacity="0.35"
          />

          {/* Delivered Araw Gold Wax Seal + Drawn Check */}
          {isDelivered ? (
            <g className="origin-[90px_86px] animate-seal-stamp" style={{ animationDelay: "120ms" }}>
              {/* Scalloped sun-seal outline */}
              <circle cx="90" cy="86" r="19" fill="var(--folk-coral-accent)" />
              <circle cx="90" cy="86" r="15" fill="var(--folk-sun-accent)" />
              <path
                d="M83 86.5 L88 91.5 L98 81"
                stroke="var(--folk-on-sun)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                pathLength={1}
                strokeDasharray="1"
                className="animate-check-draw"
                style={{ animationDelay: "260ms" }}
              />
            </g>
          ) : (
            /* Subtle rising chevrons while sending */
            <g className="animate-file-glide" style={{ animationDelay: "250ms" }}>
              <path
                d="M58 20 L64 14 L70 20"
                stroke="var(--folk-coral-accent)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>
          )}
        </svg>
      </div>

      <p className="font-display text-lg font-bold text-(--text-heading)">
        {resolvedTitle}
      </p>
      <p className="mt-1 max-w-xs text-sm leading-relaxed text-(--text-muted)">
        {resolvedSubtitle}
      </p>
    </div>
  );
}

interface MedicalFileHandoffOverlayProps {
  open: boolean;
  mode: "sending" | "delivered";
  fileName?: string;
  onClose: () => void;
}

/**
 * Lightweight, non-trapping modal card shown during and right after a medical
 * file handoff (e.g., uploading a lab result). Auto-closes cleanly once
 * delivered so the patient sees the tactile confirmation without extra clicks.
 */
export function MedicalFileHandoffOverlay({
  open,
  mode,
  fileName,
  onClose,
}: MedicalFileHandoffOverlayProps) {
  useEffect(() => {
    if (!open || mode !== "delivered") return;
    const timer = window.setTimeout(onClose, 2200);
    return () => window.clearTimeout(timer);
  }, [open, mode, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 animate-in fade-in duration-(--dur-base)"
      role="dialog"
      aria-modal="true"
      aria-label={mode === "delivered" ? "Medical file handed off" : "Sending medical file"}
    >
      <div className="relative w-full max-w-sm rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-card) p-6 shadow-(--shadow-lg)">
        {mode === "delivered" && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close confirmation"
            className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full text-(--text-muted) hover:bg-(--surface-warm) hover:text-(--text-heading) focus-visible:outline-2 focus-visible:outline-(--focus-ring)"
          >
            <X className="size-4" aria-hidden />
          </button>
        )}

        <MedicalFileHandoffScene
          mode={mode}
          title={mode === "delivered" ? "File handed off safely" : "Handing off your file…"}
          subtitle={
            mode === "delivered"
              ? fileName
                ? `${fileName} is now attached for your doctor to review.`
                : "Your doctor can now review this document in your chart."
              : fileName
                ? `Uploading ${fileName} to your clinical folder…`
                : "Uploading your document securely…"
          }
        />

        {mode === "delivered" && (
          <div className="mt-5">
            <Button
              type="button"
              onClick={onClose}
              className="h-11 w-full rounded-(--radius-pill) bg-(--action-primary) font-bold text-(--action-primary-text) hover:bg-(--action-primary-hover)"
            >
              Done
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
