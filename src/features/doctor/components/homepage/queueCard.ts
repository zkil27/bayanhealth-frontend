/**
 * Shell for the dashboard's queue cards (On-Demand, Ready to Start, Incoming,
 * Scheduled, Upcoming Today).
 *
 * They sit *inside* the dashboard's single elevated sheet — the same way the
 * patient home's services tiles sit inside its sheet — so the shell is a flat
 * bordered panel rather than a floating card with its own drop shadow. Stacking
 * shadowed cards on a shadowed slab is what made the old dashboard read as a
 * pile of widgets instead of one work area.
 */
export const QUEUE_CARD_CLASS =
  "flex w-full flex-col overflow-hidden rounded-xl border border-(--border-subtle) bg-(--surface-card)";

/**
 * Shell for a *primary* rail card — Identity, Duty, and the agenda card share
 * this, all at the brand's `--radius-canvas` (28px, "outer page slabs and
 * hero cards" per the token's own comment). `QUEUE_CARD_CLASS` above is
 * deliberately smaller (`rounded-xl`, 12px): it is for tiles nested *inside*
 * a card, the same distinction the token file itself draws between
 * `--radius-canvas` and `--radius-widget`. Before this existed, the rail's
 * three cards each picked their own radius (`rounded-2xl` on two of them,
 * this `rounded-xl` tile radius on the agenda card) and sat stacked directly
 * on top of one another with three different corner curvatures.
 */
export const RAIL_CARD_CLASS =
  // Base pass (CHANGELOG_UI_V5, doctor part 2): 16px, the card radius used
  // across the doctor side, on the grey ground with a 1px border.
  "flex w-full flex-col overflow-hidden rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card)";
