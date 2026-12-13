/**
 * Contextual, non-PHI healthcare partner catalog for non-obstructive Patient UI
 * slots (Waiting Room, Patient Home below-the-fold, Post-Consult/Medicines,
 * and Med Hub article footer).
 *
 * Strictly contextual — never reads chief complaints, diagnoses, prescriptions,
 * or past medical history (RA 10173 Data Privacy Act compliant).
 *
 * Replace the static entries below with a backend campaign endpoint when
 * partner integrations launch; component call sites do not need to change.
 */

export type PartnerSlotId =
  | "waiting-room"
  | "patient-home"
  | "post-consult"
  | "medhub-footer";

export type PartnerIconKind = "pharmacy" | "diagnostics" | "wellness" | "coverage";

export type PartnerTone = "lagoon" | "sun" | "coral" | "teal";

export interface PartnerOffer {
  readonly id: string;
  readonly slot: PartnerSlotId;
  readonly badgeLabel: "Sponsored · Partner" | "Partner service · Optional";
  readonly partnerName: string;
  readonly headline: string;
  readonly description: string;
  readonly footnote?: string;
  readonly ctaLabel: string;
  readonly href: string;
  readonly icon: PartnerIconKind;
  readonly tone: PartnerTone;
}

/**
 * Master toggle for non-obstructive partner placements. Keeping a single seam
 * lets the main repo enable/disable placements cleanly per environment.
 */
export const PARTNER_SLOTS_ENABLED = true;

export const PARTNER_OFFERS: Readonly<Record<PartnerSlotId, PartnerOffer>> = {
  "waiting-room": {
    id: "partner-wait-home-lab",
    slot: "waiting-room",
    badgeLabel: "Sponsored · Partner",
    partnerName: "Partner Diagnostics PH",
    headline: "Home-service blood & lab extraction",
    description:
      "Need lab work after your consult? Book a licensed medtech to visit your home across Metro Manila, Cavite, and Cebu.",
    ctaLabel: "See coverage",
    href: "/patient/health?tab=medhub",
    icon: "diagnostics",
    tone: "lagoon",
  },
  "patient-home": {
    id: "partner-home-pharmacy",
    slot: "patient-home",
    badgeLabel: "Sponsored · Partner",
    partnerName: "Partner Pharmacy Delivery",
    headline: "Same-day medicine delivery to your door",
    description:
      "Have FDA-registered over-the-counter essentials or prescription refills delivered nationwide with free pharmacist chat.",
    ctaLabel: "Learn more",
    href: "/patient/health?tab=medicines",
    icon: "pharmacy",
    tone: "coral",
  },
  "post-consult": {
    id: "partner-post-rx-fulfillment",
    slot: "post-consult",
    badgeLabel: "Partner service · Optional",
    partnerName: "Partner Pharmacy Network",
    headline: "Order your prescription for home delivery",
    description:
      "Skip the pharmacy line by sending your digital prescription to a participating partner branch near you.",
    footnote:
      "Optional partner service — you can always download and use your BayanHealth e-Rx at any licensed pharmacy in the Philippines.",
    ctaLabel: "Check branches",
    href: "/patient/health?tab=medicines",
    icon: "pharmacy",
    tone: "sun",
  },
  "medhub-footer": {
    id: "partner-medhub-wellness",
    slot: "medhub-footer",
    badgeLabel: "Sponsored · Partner",
    partnerName: "Bayan Wellness Partners",
    headline: "Prepaid annual checkup & HMO vouchers",
    description:
      "Compare affordable prepaid lab packages and family wellness passes from accredited Philippine clinics.",
    ctaLabel: "Explore options",
    href: "/patient/booking",
    icon: "coverage",
    tone: "teal",
  },
};

export function getPartnerOffer(slot: PartnerSlotId): PartnerOffer | null {
  if (!PARTNER_SLOTS_ENABLED) return null;
  return PARTNER_OFFERS[slot] ?? null;
}

export const PARTNER_DISMISS_PREFIX = "bh:partner-dismissed:v1:";

export function dismissStorageKey(offerId: string): string {
  return `${PARTNER_DISMISS_PREFIX}${offerId}`;
}
