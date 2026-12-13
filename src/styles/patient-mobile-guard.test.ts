import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Patient mobile guard (CHANGELOG_UI_V5 2026-12-13, Base-structured pass).
 *
 * Every file listed here has been migrated to the `--m-*` token layer and the
 * `m-*` type ramp. Once a file is on the list it may not regress to:
 *   - raw Tailwind palette colours (amber-, slate-, gray-, bg-white, text-black…),
 *     which bypass the theme and break dark mode;
 *   - hex / rgb / hsl literals inside class strings;
 *   - arbitrary pixel font sizes (`text-[13.5px]`), which is how the old
 *     fourteen-size scale crept in.
 *
 * Upstream runs a repo-wide `theme-hardcoded-color-scan`; this is the local,
 * per-file version of the same rule. Add each file as it is migrated.
 */
export const MIGRATED_PATIENT_FILES = [
  "src/app/redesign/mobile-base/page.tsx",
  "src/app/redesign/mobile-base/MobileBaseSpecimen.tsx",
  // Primitives
  "src/components/ui/list-item.tsx",
  "src/components/ui/skeleton.tsx",
  "src/components/ui/button-dock.tsx",
  "src/components/ui/tile.tsx",
  "src/components/ui/mobile-top-bar.tsx",
  "src/features/booking/components/BrandUI.tsx",
  // Shell
  "src/features/patient/components/PatientShell.tsx",
  "src/features/patient/components/PatientPage.tsx",
  "src/features/patient/components/NavBar.tsx",
  "src/features/patient/components/ActiveConsultationBanner.tsx",
  "src/features/patient/components/PatientPageHeader.tsx",
  // Home
  "src/features/patient/components/homepage/PatientHome.tsx",
  // Booking entry
  "src/features/booking/components/patient/BookingPathChooser.tsx",
  "src/features/booking/components/doctor/DoctorList.tsx",
  "src/features/booking/components/patient/DoctorSearchPanel.tsx",
  "src/app/patient/booking/search/page.tsx",
  "src/app/patient/booking/doctor/[doctorId]/page.tsx",
  // Booking steps
  "src/features/booking/components/patient/OnDemandBooking.tsx",
  "src/features/booking/components/doctor/DoctorBooking.tsx",
  "src/features/booking/components/BookingFormLoading.tsx",
  "src/features/booking/components/consultation/PaymentStep.tsx",
  "src/features/booking/components/consultation/BookingWizard.tsx",
  "src/features/booking/components/consultation/StepsIndicator.tsx",
  // Intake
  "src/features/booking/components/consultation/intake/IntakeChoice.tsx",
  "src/features/booking/components/consultation/intake/IntakeNavFooter.tsx",
  "src/app/intake/[token]/page.tsx",
  // Health
  "src/features/patient/components/health/PatientHealthView.tsx",
  "src/features/patient/components/health/HealthOverviewTab.tsx",
  "src/features/patient/components/health/PatientRecordsTab.tsx",
  "src/features/patient/components/health/MyMedicalHistoryCard.tsx",
  // Profile and chat
  "src/features/patient/components/profile/PatientProfileSettings.tsx",
  "src/features/patient/components/profile/ProfileSubPage.tsx",
  "src/features/patient/components/chat/PatientChatList.tsx",
  "src/features/patient/components/chat/PatientChatRoom.tsx",
  // Auth
  "src/app/(auth)/layout.tsx",
  "src/app/(auth)/confirm/page.tsx",
  "src/features/authentication/components/AuthBox.tsx",
  "src/features/authentication/components/SignUpFlow.tsx",
] as const;

const ROOT = process.cwd();

/** Only string literals and template chunks: comments may name banned classes. */
function classStrings(source: string): string[] {
  const noComments = source
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
  const out: string[] = [];
  for (const m of noComments.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) {
    out.push(m[1] ?? m[2] ?? m[3] ?? "");
  }
  return out;
}

const RAW_PALETTE =
  /(?:^|[\s:"'`(])-?(?:bg|text|border|ring|fill|stroke|from|via|to|outline|decoration|divide|shadow)-(?:amber|slate|gray|zinc|neutral|stone|rose|emerald|sky|indigo|yellow|orange|red|green|blue|cyan|purple|violet|pink|lime|fuchsia|teal)-\d{2,3}\b/;
const BLACK_WHITE = /(?:^|[\s:"'`(])(?:bg-white|bg-black|text-black)(?:\/\d+)?(?=$|[\s"'`])/;
const COLOR_LITERAL_IN_CLASS = /\[(?:#[0-9a-fA-F]{3,8}|rgba?\(|hsla?\()/;
const ARBITRARY_FONT_PX = /\btext-\[\d+(?:\.\d+)?px\]/;

describe("patient mobile guard", () => {
  it.each(MIGRATED_PATIENT_FILES)("%s exists", (file) => {
    expect(existsSync(join(ROOT, file))).toBe(true);
  });

  it.each(MIGRATED_PATIENT_FILES)("%s uses only theme tokens and the m-* type ramp", (file) => {
    const strings = classStrings(readFileSync(join(ROOT, file), "utf8"));
    for (const s of strings) {
      expect(s, `${file}: raw palette class in "${s}"`).not.toMatch(RAW_PALETTE);
      expect(s, `${file}: bg-white/bg-black/text-black in "${s}"`).not.toMatch(BLACK_WHITE);
      expect(s, `${file}: colour literal in class "${s}"`).not.toMatch(COLOR_LITERAL_IN_CLASS);
      expect(s, `${file}: arbitrary px font size in "${s}"`).not.toMatch(ARBITRARY_FONT_PX);
    }
  });
});
