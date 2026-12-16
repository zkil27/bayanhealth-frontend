/** Pure helpers for `ListItem` (kept JSX-free so node tests can import them). */

export type ListDensity = "default" | "compact";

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

/** Minimum row height token for a row (phones, and patient rows everywhere). */
export function listItemMinHeight(hasDescription: boolean): "var(--m-row)" | "var(--m-row-2line)" {
  return hasDescription ? "var(--m-row-2line)" : "var(--m-row)";
}

/**
 * Row height classes. `compact` (doctor desktop) keeps the 56/72px phone rows
 * below `lg` and drops to 44/60px (`--d-row`, `--d-row-2line`) from `lg` up.
 */
export function listItemHeightClass(hasDescription: boolean, density: ListDensity = "default"): string {
  const base = hasDescription ? "min-h-(--m-row-2line)" : "min-h-(--m-row)";
  if (density === "default") return base;
  return `${base} ${hasDescription ? "lg:min-h-(--d-row-2line)" : "lg:min-h-(--d-row)"}`;
}
