import { describe, expect, it } from "vitest";

import { computeStaggerDelayMs } from "./patientReveal";

describe("computeStaggerDelayMs", () => {
  it("returns 0 for index 0 and negative indices", () => {
    expect(computeStaggerDelayMs(0)).toBe(0);
    expect(computeStaggerDelayMs(-3)).toBe(0);
  });

  it("scales linearly by stepMs up to the 8-step cap", () => {
    expect(computeStaggerDelayMs(1, 40)).toBe(40);
    expect(computeStaggerDelayMs(4, 40)).toBe(160);
    expect(computeStaggerDelayMs(8, 40)).toBe(320);
  });

  it("caps long lists so later items never stall", () => {
    expect(computeStaggerDelayMs(12, 40)).toBe(320);
    expect(computeStaggerDelayMs(99, 35)).toBe(280);
  });
});
