import type { ActiveConsultStage } from "@/lib/patient/activeConsultationStorage";

export interface ActiveStageMeta {
  stepIndex: number;
  badgeLabel: string;
  dockTitle: string;
  sheetTitle: string;
  reassurance: string;
  primaryCta: string;
  quickChipLabel: string;
}

export const CARE_ROUTE_STOPS = [
  { id: "intake", label: "Intake" },
  { id: "payment", label: "Payment" },
  { id: "waiting_queue", label: "Doctor" },
  { id: "room", label: "Live Room" },
] as const;

export function getActiveStageMeta(
  stage: ActiveConsultStage,
  status?: string,
): ActiveStageMeta {
  if (stage === "room" || status === "in_progress") {
    return {
      stepIndex: 3,
      badgeLabel: "Live consultation",
      dockTitle: "Your consultation is live",
      sheetTitle: "Your consultation room is open",
      reassurance:
        "Your doctor is in the room or ready for your video session. Jump back in anytime—your spot is held.",
      primaryCta: "Rejoin video room",
      quickChipLabel: "Join",
    };
  }

  if (stage === "waiting_queue") {
    const confirmed = status === "confirmed";
    return {
      stepIndex: 2,
      badgeLabel: confirmed ? "Room ready" : "Finding doctor",
      dockTitle: confirmed ? "Doctor ready for you" : "Waiting for a doctor",
      sheetTitle: confirmed
        ? "Your doctor is ready to start"
        : "Finding an available PRC doctor",
      reassurance: confirmed
        ? "Your teleconsultation has been confirmed. Open the waiting room or message your doctor below."
        : "You can browse your records or test your camera while we match you—we won't lose your place in line.",
      primaryCta: confirmed ? "Open waiting room" : "Track consultation",
      quickChipLabel: confirmed ? "Open" : "Track",
    };
  }

  if (stage === "payment") {
    return {
      stepIndex: 1,
      badgeLabel: "Payment hold",
      dockTitle: "Complete payment hold",
      sheetTitle: "Finish booking payment",
      reassurance:
        "Your intake details are saved. Complete your payment hold so we can connect you to a doctor.",
      primaryCta: "Complete payment",
      quickChipLabel: "Pay",
    };
  }

  return {
    stepIndex: 0,
    badgeLabel: "Intake draft",
    dockTitle: "Unfinished intake form",
    sheetTitle: "Continue your medical intake",
    reassurance:
      "Your answers are safely saved. Finish your intake so your doctor has your symptoms before the call.",
    primaryCta: "Continue intake",
    quickChipLabel: "Resume",
  };
}

export function formatServiceLabel(serviceType?: string): string {
  switch (serviceType) {
    case "fit-for-work":
      return "Fit to Work";
    case "fit-for-climb":
      return "Fit to Climb";
    case "fit-for-travel":
      return "Fit to Travel";
    case "fit-for-school":
      return "Fit to School";
    case "sick-leave":
      return "Sick Leave";
    case "teleconsult":
      return "Teleconsult";
    default:
      return "Teleconsultation";
  }
}

export function formatElapsedSince(
  timestampMs: number,
  nowMs = Date.now(),
): string {
  const diffMs = Math.max(0, nowMs - timestampMs);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "Just started";
  if (mins < 60) return `${mins}m elapsed`;
  const hours = Math.floor(mins / 60);
  const remMins = mins % 60;
  return remMins > 0 ? `${hours}h ${remMins}m elapsed` : `${hours}h elapsed`;
}
