import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Base "button dock": the bottom bar that always holds the screen's next step,
 * in the thumb zone, above the iOS home indicator.
 *
 * Separate from `StickyActionBar` on purpose: that bar ships in the doctor
 * post-consult workspace and must not move. This one is the patient mobile
 * version.
 *
 * - Below `lg` it is `sticky bottom-0` inside the page's scroll column. Place
 *   it as the LAST child of the element that spans the page content (wrap any
 *   intermediate column in `max-lg:contents` so the dock's containing block is
 *   the whole page, not one column).
 * - From `lg` up, `inline` (default) drops the chrome and the dock is a plain
 *   row where it sits, so desktop layouts keep their own sticky columns.
 * - Elevation is declared once: a shadow cast upward (`--m-elev-above`). Dark
 *   mode adds a hairline, because a black shadow on a dark page reads as nothing.
 *
 * `summary` is an optional line above the actions (e.g. a total the screen
 * already shows). Never compute a new value for it.
 */
export function ButtonDock({
  summary,
  children,
  className,
  desktop = "inline",
  "aria-label": ariaLabel,
}: {
  summary?: ReactNode;
  children: ReactNode;
  className?: string;
  desktop?: "inline" | "sticky";
  "aria-label"?: string;
}) {
  return (
    <div
      data-slot="button-dock"
      role="region"
      aria-label={ariaLabel ?? "Next step"}
      className={cn(
        "sticky bottom-0 z-20 -mx-4 flex flex-col gap-3 bg-(--surface-card) px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-(--m-elev-above) dark:border-t dark:border-(--border-subtle) sm:-mx-6 sm:px-6 md:-mx-8 md:px-8",
        desktop === "inline" &&
          "lg:static lg:mx-0 lg:max-w-xl lg:bg-transparent lg:px-0 lg:pt-0 lg:pb-0 lg:shadow-none lg:dark:border-t-0",
        className,
      )}
    >
      {summary ? <div className="flex min-w-0 items-center justify-between gap-3 m-body-sm text-(--text-muted)">{summary}</div> : null}
      {/* Primary last: it lands under the right thumb and at the end of the reading line. */}
      <div className="flex w-full items-center gap-2 [&>*]:min-w-0 [&>*:last-child]:flex-1">{children}</div>
    </div>
  );
}
