/**
 * Which shell chrome a patient route shows (the Uber pattern, patient mobile
 * layer, CHANGELOG_UI_V5 2026-12-13).
 *
 * - The bottom tab bar is for moving between top-level destinations. It shows
 *   on the four tab roots and the conversation list only. Flow screens (search,
 *   doctor detail, booking, a booking's detail, a chat room, profile subpages)
 *   hide it: they have a back control in the top bar and their next step in a
 *   bottom button dock, and a tab bar there would compete with that dock for
 *   the thumb zone.
 * - The live-consultation dock follows the tab bar on phones. On desktop
 *   (where there is no tab bar) it keeps floating bottom-right everywhere,
 *   except on the screen for the same consultation, where it would point at
 *   the page you are already on.
 *
 * Pure so it can be unit tested; `NavBar` and `ActiveConsultationBanner` read it.
 */

export const PATIENT_TAB_ROOTS = [
  "/patient",
  "/patient/health",
  "/patient/booking",
  "/patient/profile",
  "/patient/chat",
] as const;

export type BannerPlacement = "everywhere" | "desktop" | "hidden";

export interface PatientChrome {
  /** Show the mobile bottom tab bar. */
  nav: boolean;
  /** Where the live-consultation dock may show. */
  banner: BannerPlacement;
}

/** Path without query, hash or trailing slash ("/patient/" → "/patient"). */
export function normalizePatientPath(pathname: string | null | undefined): string {
  const raw = (pathname ?? "").split(/[?#]/)[0] ?? "";
  const trimmed = raw.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

export function patientChromeFor(
  pathname: string | null | undefined,
  activeBookingId?: string | null,
): PatientChrome {
  const path = normalizePatientPath(pathname);
  const nav = (PATIENT_TAB_ROOTS as readonly string[]).includes(path);

  let banner: BannerPlacement = nav ? "everywhere" : "desktop";
  if (activeBookingId) {
    const id = encodeURIComponent(activeBookingId);
    const sameConsult =
      path === `/consultation/room/${id}` ||
      path === `/consultation/room/${activeBookingId}` ||
      path === `/patient/booking/getBooking/${id}` ||
      path === `/patient/booking/getBooking/${activeBookingId}` ||
      path.startsWith(`/consultation/room/${id}/`) ||
      path.startsWith(`/patient/booking/getBooking/${id}/`);
    if (sameConsult) banner = "hidden";
  }
  return { nav, banner };
}
