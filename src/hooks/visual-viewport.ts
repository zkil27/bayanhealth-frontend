/**
 * Pure part of `useVisualViewportHeight` (kept JSX- and DOM-free so it can be
 * unit tested in node).
 *
 * The visual viewport shrinks when the iOS / Android on-screen keyboard opens,
 * while `100dvh` does not (iOS Safari keeps the layout viewport). A chat screen
 * sized to the visual viewport keeps its composer on screen above the keyboard.
 *
 * Returns the height to use in px, or `null` when the browser gives nothing
 * usable (the caller then falls back to `100dvh`). Never taller than the
 * layout viewport, never shorter than `min` (so a tiny landscape keyboard
 * view still shows the composer and one message).
 */
export function clampViewportHeight(
  visualHeight: number | null | undefined,
  layoutHeight: number | null | undefined,
  min = 240,
): number | null {
  if (typeof visualHeight !== "number" || !Number.isFinite(visualHeight) || visualHeight <= 0) {
    return null;
  }
  const ceiling =
    typeof layoutHeight === "number" && Number.isFinite(layoutHeight) && layoutHeight > 0
      ? layoutHeight
      : visualHeight;
  return Math.round(Math.max(Math.min(visualHeight, ceiling), Math.min(min, ceiling)));
}
