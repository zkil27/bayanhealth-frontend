import { describe, expect, it } from "vitest";

import { normalizePatientPath, patientChromeFor } from "./patientChrome";

describe("normalizePatientPath", () => {
  it("strips query, hash and trailing slashes", () => {
    expect(normalizePatientPath("/patient/")).toBe("/patient");
    expect(normalizePatientPath("/patient/health?tab=records")).toBe("/patient/health");
    expect(normalizePatientPath("/patient/booking#top")).toBe("/patient/booking");
    expect(normalizePatientPath("")).toBe("/");
    expect(normalizePatientPath(null)).toBe("/");
  });
});

describe("patientChromeFor", () => {
  it.each(["/patient", "/patient/health", "/patient/booking", "/patient/profile", "/patient/chat"])(
    "shows the tab bar on the root %s",
    (path) => {
      expect(patientChromeFor(path)).toEqual({ nav: true, banner: "everywhere" });
    },
  );

  it("treats a trailing slash or query on a root as the root", () => {
    expect(patientChromeFor("/patient/health/").nav).toBe(true);
    expect(patientChromeFor("/patient/health?tab=medhub").nav).toBe(true);
  });

  it.each([
    "/patient/booking/search",
    "/patient/booking/doctor/doc-1",
    "/patient/booking/createBooking",
    "/patient/booking/createBooking/doc-1",
    "/patient/booking/getBooking/bk-1",
    "/patient/chat/bk-1",
    "/patient/profile/details",
    "/patient/profile/doctor-preferences",
  ])("hides the tab bar on the flow screen %s and keeps the dock to desktop", (path) => {
    expect(patientChromeFor(path)).toEqual({ nav: false, banner: "desktop" });
  });

  it("does not treat a prefix lookalike as a root", () => {
    expect(patientChromeFor("/patientx").nav).toBe(false);
    expect(patientChromeFor("/patient/healthy").nav).toBe(false);
  });

  it("hides the live dock on the same consultation's screens", () => {
    expect(patientChromeFor("/patient/booking/getBooking/bk-1", "bk-1").banner).toBe("hidden");
    expect(patientChromeFor("/consultation/room/bk-1", "bk-1").banner).toBe("hidden");
  });

  it("keeps the live dock on another booking's detail (desktop only there)", () => {
    expect(patientChromeFor("/patient/booking/getBooking/bk-2", "bk-1").banner).toBe("desktop");
  });

  it("keeps the dock on roots while a consultation is active", () => {
    expect(patientChromeFor("/patient", "bk-1")).toEqual({ nav: true, banner: "everywhere" });
  });

  it("matches encoded booking ids", () => {
    expect(patientChromeFor("/patient/booking/getBooking/bk%201", "bk 1").banner).toBe("hidden");
  });
});
