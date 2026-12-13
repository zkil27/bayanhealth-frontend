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

  // Existing legacy WebP illustrations
  "patient/finding-doctor": { width: 448, height: 359, onDark: false, format: "webp" },
  "patient/consult-now": { width: 288, height: 308, onDark: false, format: "webp" },
  "patient/book-later": { width: 288, height: 262, onDark: false, format: "webp" },
  "patient/no-bookings": { width: 288, height: 187, onDark: false, format: "webp" },
  "patient/care-plan-pending": { width: 192, height: 205, onDark: false, format: "webp" },
  "patient/no-articles": { width: 192, height: 172, onDark: false, format: "webp" },
  "doctor/standby-on-duty": { width: 192, height: 178, onDark: false, format: "webp" },
  "doctor/standby-offline": { width: 192, height: 134, onDark: false, format: "webp" },
  "doctor/all-clear": { width: 192, height: 133, onDark: false, format: "webp" },
  "doctor/day-open": { width: 192, height: 137, onDark: false, format: "webp" },
  "doctor/moonlight": { width: 288, height: 267, onDark: false, format: "webp" },
  "doctor/kyc-under-review": { width: 288, height: 209, onDark: false, format: "webp" },
  "doctor/kyc-upload": { width: 192, height: 196, onDark: false, format: "webp" },
  "doctor/no-history": { width: 288, height: 299, onDark: false, format: "webp" },
  "doctor/no-documents": { width: 192, height: 133, onDark: false, format: "webp" },
  "shared/video-waiting": { width: 288, height: 161, onDark: true, format: "webp" },
} as const satisfies Record<string, IllustrationAssetMeta>;

export type IllustrationName = keyof typeof ILLUSTRATIONS;
