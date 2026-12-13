import { describe, expect, it } from "vitest";

import { clampViewportHeight } from "./visual-viewport";

describe("clampViewportHeight", () => {
  it("follows the visual viewport when the keyboard shrinks it", () => {
    expect(clampViewportHeight(420, 844)).toBe(420);
  });

  it("never exceeds the layout viewport", () => {
    expect(clampViewportHeight(900, 844)).toBe(844);
  });

  it("keeps a minimum so the composer stays visible", () => {
    expect(clampViewportHeight(120, 844, 240)).toBe(240);
  });

  it("caps the minimum at the layout viewport", () => {
    expect(clampViewportHeight(100, 200, 240)).toBe(200);
  });

  it("returns null when there is nothing usable", () => {
    expect(clampViewportHeight(null, 844)).toBeNull();
    expect(clampViewportHeight(0, 844)).toBeNull();
    expect(clampViewportHeight(Number.NaN, 844)).toBeNull();
  });

  it("rounds fractional heights", () => {
    expect(clampViewportHeight(421.6, 844)).toBe(422);
  });
});
