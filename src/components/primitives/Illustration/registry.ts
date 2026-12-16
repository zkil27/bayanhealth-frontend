/**
 * Generated from docs/illustrations/manifest.json + Figma Filipino
 * Folk-Geometric dark-mode-ready vector set (`format: "svg"`, `onDark: true`).
 * Only assets that exist in public/illustrations are registered, so a missing
 * file is a type error.
 */
export interface IllustrationAssetMeta {
  readonly width: number;
  readonly height: number;
  /** True when the asset has luminous fills / transparent canvas that read cleanly on dark mode without a light backing plate. */
  readonly onDark: boolean;
  readonly format?: "svg" | "webp";
}

export const ILLUSTRATIONS = {
  // Refreshed Figma Filipino Folk-Geometric vector illustrations (dark-mode native SVGs)
  "patient/home-welcome": { width: 380, height: 320, onDark: true, format: "svg" },
  "patient/consult-complete": { width: 380, height: 320, onDark: true, format: "svg" },
  "patient/booking-confirmed": { width: 380, height: 320, onDark: true, format: "svg" },
  "patient/doctor-matched": { width: 380, height: 320, onDark: true, format: "svg" },
  "patient/no-records": { width: 300, height: 300, onDark: true, format: "svg" },
  "patient/no-medicines": { width: 320, height: 260, onDark: true, format: "svg" },
  "patient/no-doctors": { width: 300, height: 300, onDark: true, format: "svg" },
  "shared/no-conversations": { width: 320, height: 280, onDark: true, format: "svg" },

  // Newly added Figma Filipino Folk-Geometric vector illustrations (dark-mode native SVGs)
  "patient/care-guide": { width: 320, height: 280, onDark: true, format: "svg" },
  "patient/file-handoff": { width: 320, height: 280, onDark: true, format: "svg" },
  "patient/medical-history": { width: 320, height: 280, onDark: true, format: "svg" },
  "patient/onboarding-welcome": { width: 360, height: 320, onDark: true, format: "svg" },

  // Base set (2026-12, Figma page "Base mobile set (2026-12)", brief:
  // docs/illustrations/BASE_MOBILE_PROMPTS.md). Transparent, mid-tone
  // silhouettes, so one file reads on cream, white and both dark grounds.
  // Service-tile icons (160 x 160, shown at 48px in place of the Lucide plate).
  "services/fit-to-work": { width: 160, height: 160, onDark: true, format: "svg" },
  "services/sick-leave": { width: 160, height: 160, onDark: true, format: "svg" },
  "services/prescription": { width: 160, height: 160, onDark: true, format: "svg" },
  "services/lab-review": { width: 160, height: 160, onDark: true, format: "svg" },
  "services/records": { width: 160, height: 160, onDark: true, format: "svg" },
  "services/all-services": { width: 160, height: 160, onDark: true, format: "svg" },
  // Replacements for the legacy WebP set (same proportions, so layouts don't shift).
  "patient/finding-doctor": { width: 448, height: 359, onDark: true, format: "svg" },
  "patient/consult-now": { width: 288, height: 308, onDark: true, format: "svg" },
  "patient/book-later": { width: 288, height: 262, onDark: true, format: "svg" },
  "patient/no-bookings": { width: 288, height: 187, onDark: true, format: "svg" },
  "patient/care-plan-pending": { width: 192, height: 205, onDark: true, format: "svg" },
  "patient/no-articles": { width: 192, height: 172, onDark: true, format: "svg" },
  "doctor/standby-on-duty": { width: 192, height: 178, onDark: true, format: "svg" },
  "doctor/standby-offline": { width: 192, height: 134, onDark: true, format: "svg" },
  "doctor/all-clear": { width: 192, height: 133, onDark: true, format: "svg" },
  "doctor/day-open": { width: 192, height: 137, onDark: true, format: "svg" },
  "doctor/moonlight": { width: 288, height: 267, onDark: true, format: "svg" },
  "doctor/kyc-under-review": { width: 288, height: 209, onDark: true, format: "svg" },
  "doctor/kyc-upload": { width: 192, height: 196, onDark: true, format: "svg" },
  "doctor/no-history": { width: 288, height: 299, onDark: true, format: "svg" },
  "doctor/no-documents": { width: 192, height: 133, onDark: true, format: "svg" },
  "shared/video-waiting": { width: 288, height: 161, onDark: true, format: "svg" },
} as const satisfies Record<string, IllustrationAssetMeta>;

export type IllustrationName = keyof typeof ILLUSTRATIONS;
