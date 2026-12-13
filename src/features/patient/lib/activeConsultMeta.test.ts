import { describe, expect, it } from "vitest";

import {
  formatElapsedSince,
  formatServiceLabel,
  getActiveStageMeta,
} from "./activeConsultMeta";

describe("activeConsultMeta", () => {
  it("maps live room stage and in_progress status to step index 3", () => {
    expect(getActiveStageMeta("room").stepIndex).toBe(3);
    expect(getActiveStageMeta("waiting_queue", "in_progress").stepIndex).toBe(3);
    expect(getActiveStageMeta("room").quickChipLabel).toBe("Join");
  });

  it("maps waiting queue confirmed vs matching states cleanly", () => {
    expect(getActiveStageMeta("waiting_queue", "confirmed").badgeLabel).toBe("Room ready");
    expect(getActiveStageMeta("waiting_queue", "pending").badgeLabel).toBe("Finding doctor");
  });

  it("maps intake and payment stages to step indices 0 and 1", () => {
    expect(getActiveStageMeta("intake").stepIndex).toBe(0);
    expect(getActiveStageMeta("payment").stepIndex).toBe(1);
  });

  it("formats elapsed durations readably", () => {
    const now = 1_000_000_000;
    expect(formatElapsedSince(now - 10_000, now)).toBe("Just started");
    expect(formatElapsedSince(now - 5 * 60_000, now)).toBe("5m elapsed");
    expect(formatElapsedSince(now - 90 * 60_000, now)).toBe("1h 30m elapsed");
  });

  it("formats known service types with a sensible fallback", () => {
    expect(formatServiceLabel("sick-leave")).toBe("Sick Leave");
    expect(formatServiceLabel("teleconsult")).toBe("Teleconsult");
    expect(formatServiceLabel(undefined)).toBe("Teleconsultation");
  });
});
