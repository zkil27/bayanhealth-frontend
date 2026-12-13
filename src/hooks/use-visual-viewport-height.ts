"use client";

import { useEffect, useState } from "react";

import { clampViewportHeight } from "./visual-viewport";

/**
 * Height of the visual viewport in px, tracking the on-screen keyboard.
 * `null` on the server, on the first client render, and where
 * `window.visualViewport` is missing; callers fall back to `100dvh`.
 */
export function useVisualViewportHeight(min = 240): number | null {
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!vv) return;
    const update = () => setHeight(clampViewportHeight(vv.height, window.innerHeight, min));
    update();
    vv.addEventListener("resize", update);
    return () => vv.removeEventListener("resize", update);
  }, [min]);

  return height;
}
