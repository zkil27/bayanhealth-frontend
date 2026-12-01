import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/brand";

/**
 * The shared frame for a Home dashboard panel.
 *
 * Every tile in the clinical grid has the same four states — heading with an
 * optional "See all", loading, content, and a one-line empty state with a route
 * out — and having each tile re-implement them is how the panels drifted apart
 * the last time.
 *
 * `framed` wraps the panel in the standard dashboard {@link Card} surface
 * (`--surface-card`, `--border-subtle`, `--radius-card`, `--shadow-card`). The
 * three tier-3 record panels — documents, recent visits, health profile — all
 * pass it, so they share one container treatment and, with `h-full` on the card,
 * bottom-align across the row instead of reading as a dashed box beside a set of
 * floating pills beside a solid card.
 *
 * `subCard` demotes the panel's own heading to a small label and drops its
 * per-panel "See all". The tier-3 panels use it because they now sit under one
 * macro "Your health records" header with a single "View all history" anchor —
 * three headings at the same weight as "What do you need?" and "Health guidance"
 * had chopped the middle of the page into five equal-looking sections.
 */
export function HomePanel({
  slot,
  title,
  icon,
  seeAllHref,
  seeAllLabel = "See all",
  action,
  isLoading,
  isEmpty,
  emptyLine,
  emptyIcon,
  emptyHref,
  emptyLinkLabel,
  framed,
  subCard,
  headingClassName,
  className,
  children,
}: {
  /** `data-slot` value, for tests and styling hooks. */
  slot: string;
  title: string;
  /** Small leading glyph beside the heading, e.g. the care-violet accent. */
  icon?: ReactNode;
  seeAllHref?: string;
  seeAllLabel?: string;
  /** Demote the heading to a label and drop the per-panel "See all". */
  subCard?: boolean;
  /** Extra classes on the heading — e.g. a readable tone on a tinted panel. */
  headingClassName?: string;
  /** Rendered under the content, e.g. an "update" control. */
  action?: ReactNode;
  isLoading?: boolean;
  isEmpty?: boolean;
  emptyLine?: string;
  /** Small outline glyph shown inline, leading {@link emptyLine}. */
  emptyIcon?: ReactNode;
  emptyHref?: string;
  emptyLinkLabel?: string;
  /** Wrap the panel in the standard dashboard card surface. */
  framed?: boolean;
  /**
   * Extra classes on the panel root. Home's tier-3 grid passes `h-full` so the
   * three record panels stretch to a common height and their cards bottom-align
   * regardless of how much each one holds.
   */
  className?: string;
  children: ReactNode;
}) {
  const body = (
    <section
      data-slot={slot}
      aria-labelledby={`${slot}-heading`}
      // When framed, `className` styles the card, not this inner section too.
      className={cn("flex flex-col gap-3", framed ? "flex-1" : className)}
    >
      <div className="flex items-center justify-between gap-3">
        {subCard ? (
          <h3
            id={`${slot}-heading`}
            className={cn(
              "flex items-center gap-2 text-[15px] font-semibold text-(--text-heading) [&_svg]:size-4 [&_svg]:shrink-0",
              headingClassName,
            )}
          >
            {icon}
            {title}
          </h3>
        ) : (
          <h2
            id={`${slot}-heading`}
            className={cn(
              "flex items-center gap-2 text-[16px] font-bold tracking-[-0.01em] text-(--text-heading) [&_svg]:size-[18px] [&_svg]:shrink-0",
              headingClassName,
            )}
          >
            {icon}
            {title}
          </h2>
        )}
        {seeAllHref && !subCard ? (
          <Link
            href={seeAllHref}
            className="inline-flex min-h-11 shrink-0 items-center text-[15px] font-semibold text-(--text-link) hover:text-(--text-link-hover)"
          >
            {seeAllLabel}
          </Link>
        ) : null}
      </div>

      {isLoading ? (
        <div className="flex flex-col gap-2.5" role="status" aria-live="polite">
          {[0, 1].map((row) => (
            <div
              key={row}
              className="h-16 animate-pulse rounded-(--radius-widget) bg-muted"
            />
          ))}
        </div>
      ) : isEmpty ? (
        /*
          One compact row, not a centred box.
          The empty state used to grow to fill the panel and centre a 28px glyph
          over its copy — roughly 120px of dashed outline per panel. On a new
          account every panel is empty at once, so the page read as broken rather
          than as new. It is now a single line: small glyph, the sentence, and the
          way out, in about 44px.
        */
        <div
          data-slot={`${slot}-empty`}
          className="flex animate-in flex-col gap-2 duration-150 ease-(--ease-out) fade-in rounded-(--radius-widget) border border-dashed border-(--border-default) px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-x-2.5 sm:gap-y-1"
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {emptyIcon ? (
              <span
                aria-hidden
                className="shrink-0 text-(--text-subtle) [&_svg]:size-4"
              >
                {emptyIcon}
              </span>
            ) : null}
            <p className="min-w-0 text-[15px] leading-snug text-(--text-muted)">
              {emptyLine}
            </p>
          </div>
          {emptyHref && emptyLinkLabel ? (
            <Link
              href={emptyHref}
              className="inline-flex min-h-11 shrink-0 items-center gap-1 text-[15px] font-semibold text-(--text-link) transition-colors hover:text-(--text-link-hover)"
            >
              {emptyLinkLabel}
              <ArrowRight className="size-3.5" />
            </Link>
          ) : null}
        </div>
      ) : (
        // Takes over from the loading rows with a 150ms fade, no movement. The
        // wrapper repeats the section's column and gap, so layout is unchanged.
        <div className="flex min-h-0 flex-1 animate-in flex-col gap-3 duration-150 ease-(--ease-out) fade-in">
          {children}
        </div>
      )}

      {action}
    </section>
  );

  if (framed) {
    return (
      <Card
        variant="floating"
        // Static container: no hover treatment (DESIGN.md "Cards").
        className={cn("flex h-full min-w-0 flex-col p-4 sm:p-5", className)}
      >
        {body}
      </Card>
    );
  }

  return body;
}
