/**
 * Pure state for `MobileTopBar` (the Base large-title pattern).
 *
 * The page renders a large title under the bar. While that title is on
 * screen the bar stays quiet (no title, no hairline). Once the title has
 * scrolled under the bar, the bar takes over: its own small title fades in and
 * a hairline separates it from the content. Pages without a large title show
 * the bar title from the start.
 */
export interface TopBarState {
  showBarTitle: boolean;
  showDivider: boolean;
}

export function topBarState(input: { hasLargeTitle: boolean; sentinelVisible: boolean }): TopBarState {
  if (!input.hasLargeTitle) return { showBarTitle: true, showDivider: !input.sentinelVisible };
  const collapsed = !input.sentinelVisible;
  return { showBarTitle: collapsed, showDivider: collapsed };
}
