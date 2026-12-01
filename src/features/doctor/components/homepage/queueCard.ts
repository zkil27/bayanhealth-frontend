/**
 * Surface classes for the doctor dashboard (`/doctor`).
 *
 * Overhaul Phase 4 (DESIGN.md "Elevation" and "Shapes"): the dashboard is one
 * level of white cards sitting directly on the shell's `--surface-canvas`.
 * There is no outer sheet around them and no cream box inside them. Inner
 * grouping uses spacing and `divide-y` rules; anything that genuinely needs a
 * frame inside a card is a widget at 8px, which keeps the concentric rule
 * `R_inner = max(4px, R_outer - padding)` true inside a 12px card with 16px
 * padding.
 */

/**
 * Level 1 card on the canvas: 12px corners (`--radius-card`), 1px
 * `--border-subtle` edge and the neutral `--shadow-card`. Every dashboard
 * card (command bar, queue, recent consultations, agenda) uses this.
 */
export const RAIL_CARD_CLASS =
  "flex w-full flex-col overflow-hidden rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)";

/**
 * A framed widget *inside* a card (8px, `--radius-widget`), with no shadow of
 * its own. Use sparingly: a list inside a card should be `divide-y` rows, not
 * a stack of these.
 */
export const QUEUE_CARD_CLASS =
  "flex w-full flex-col overflow-hidden rounded-(--radius-widget) border border-(--border-subtle) bg-(--surface-card)";

/** The header strip of a dashboard card: title on the left, one action on the right. */
export const CARD_HEADER_CLASS =
  "flex min-h-12 items-center justify-between gap-3 border-b border-(--border-subtle) px-4 py-2.5";

/** A dashboard card title: 16px / 600, navy. */
export const CARD_TITLE_CLASS = "text-base font-semibold text-(--text-heading)";
