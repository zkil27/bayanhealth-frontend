/** Pure helpers for `ListItem` (kept JSX-free so node tests can import them). */

/** Which element a row renders as. */
export function listItemElement(input: { href?: string; onClick?: unknown; disabled?: boolean }):
  | "link"
  | "anchor"
  | "button"
  | "static" {
  if (input.disabled) return "static";
  if (input.href) {
    // tel:, mailto: and absolute URLs bypass the Next router.
    return /^(?:[a-z]+:|\/\/)/i.test(input.href) ? "anchor" : "link";
  }
  if (input.onClick) return "button";
  return "static";
}

/** Minimum row height token for a row. */
export function listItemMinHeight(hasDescription: boolean): "var(--m-row)" | "var(--m-row-2line)" {
  return hasDescription ? "var(--m-row-2line)" : "var(--m-row)";
}
