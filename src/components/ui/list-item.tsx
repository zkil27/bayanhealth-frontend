"use client";

import Link from "next/link";
import { Children, createContext, isValidElement, useContext, type ComponentProps, type ReactNode } from "react";
import { ChevronRight, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { listItemElement, listItemHeightClass, type ListDensity } from "./list-item-helpers";

/** Set by `ListGroup density`, read by every `ListItem` inside it. */
const DensityContext = createContext<ListDensity>("default");

/**
 * Base-style list row (Uber Base "List item"): artwork, label, optional
 * description, trailing content. The whole row is the target, so on a phone
 * the thumb never has to find a small chevron.
 *
 * - 56px tall, 72px when it carries a description (`--m-row` / `--m-row-2line`).
 * - Pressed state is Base's flat darkening overlay (`m-press`), not a lift.
 * - The inset hairline under each row starts after the artwork, and the
 *   last row in a `ListGroup` drops it.
 *
 * Presentation only. Callers keep their own hrefs, handlers and test ids.
 */

export type ListItemTone = "neutral" | "teal" | "navy" | "lagoon" | "coral" | "sun" | "danger" | "attention";

const ICON_TONE: Record<ListItemTone, string> = {
  neutral: "bg-(--surface-sunken) text-(--text-heading) dark:bg-(--surface-raised)",
  teal: "bg-(--folk-teal-bg) text-(--folk-teal-fg)",
  navy: "bg-(--folk-navy-bg) text-(--folk-navy-fg)",
  lagoon: "bg-(--folk-lagoon-bg) text-(--folk-lagoon-fg)",
  coral: "bg-(--folk-coral-bg) text-(--folk-coral-fg)",
  sun: "bg-(--folk-sun-bg) text-(--folk-sun-fg)",
  danger: "bg-(--danger-bg) text-(--danger-fg)",
  attention: "bg-(--attention-bg) text-(--attention-fg)",
};

export { listItemElement };
export { listItemMinHeight } from "./list-item-helpers";

export interface ListItemProps {
  label: ReactNode;
  description?: ReactNode;
  /** A Lucide icon, drawn on a 40px toned plate. */
  icon?: LucideIcon;
  iconTone?: ListItemTone;
  /** Custom artwork (avatar, illustration). Wins over `icon`. */
  artwork?: ReactNode;
  /** Value, tag, switch… shown before the chevron. */
  trailing?: ReactNode;
  /** Show a chevron. Defaults to true for links. */
  chevron?: boolean;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  /** `danger` colours the label (sign out, emergency). */
  tone?: "default" | "danger";
  /** Hide this row's inset hairline. `ListGroup` hides the last one itself. */
  divider?: boolean;
  className?: string;
  /** Extra props for the rendered element (`aria-*`, `data-*`, `target`). */
  elementProps?: Record<string, unknown>;
  /**
   * `compact` (doctor desktop): phone sizes below `lg`, 44/60px rows, a 32px
   * icon plate and 14px text from `lg` up. Inherits from `ListGroup`.
   */
  density?: ListDensity;
  /** Marks the selected row (e.g. the open document). */
  selected?: boolean;
}

export function ListItem({
  label,
  description,
  icon: Icon,
  iconTone = "neutral",
  artwork,
  trailing,
  chevron,
  href,
  onClick,
  disabled,
  tone = "default",
  divider = true,
  className,
  elementProps,
  density: densityProp,
  selected = false,
}: ListItemProps) {
  const inherited = useContext(DensityContext);
  const density = densityProp ?? inherited;
  const compact = density === "compact";
  const kind = listItemElement({ href, onClick, disabled });
  const interactive = kind !== "static";
  const showChevron = chevron ?? (kind === "link" || kind === "anchor");
  const hasArt = Boolean(artwork || Icon);

  const body = (
    <>
      {artwork ? (
        <span className="flex shrink-0 items-center justify-center">{artwork}</span>
      ) : Icon ? (
        <span
          aria-hidden
          className={cn(
            "flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md)",
            compact && "lg:size-8 lg:rounded-(--m-radius-sm)",
            ICON_TONE[iconTone],
          )}
        >
          <Icon className={cn("size-5", compact && "lg:size-4")} strokeWidth={2} />
        </span>
      ) : null}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span
          className={cn(
            "m-label-md",
            compact && "lg:m-label-sm",
            tone === "danger" ? "text-(--danger-fg)" : "text-(--text-heading)",
          )}
        >
          {label}
        </span>
        {description ? (
          <span className={cn("m-body-sm text-(--text-muted)", compact && "lg:m-caption lg:font-normal")}>{description}</span>
        ) : null}
      </span>
      {trailing ? <span className="flex shrink-0 items-center gap-2 m-body-sm text-(--text-muted)">{trailing}</span> : null}
      {showChevron ? (
        <ChevronRight aria-hidden className="size-5 shrink-0 text-(--text-subtle)" strokeWidth={2} />
      ) : null}
    </>
  );

  const rowClass = cn(
    "relative flex w-full items-center gap-4 px-4 py-3 text-left outline-none",
    listItemHeightClass(Boolean(description), density),
    compact && "lg:gap-3 lg:px-3 lg:py-2",
    selected && "bg-(--surface-accent-soft) dark:bg-(--folk-teal-bg)",
    divider &&
      (hasArt
        ? cn(
            "after:absolute after:right-0 after:bottom-0 after:left-[4.5rem] after:h-px after:bg-(--border-subtle)",
            compact && "lg:after:left-14",
          )
        : "after:absolute after:right-0 after:bottom-0 after:left-4 after:h-px after:bg-(--border-subtle)"),
    interactive &&
      "m-press cursor-pointer hover:bg-(--surface-warm-soft) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring) dark:hover:bg-(--surface-raised)",
    disabled && "opacity-60",
    className,
  );

  if (kind === "link") {
    return (
      <Link data-slot="list-item" href={href!} className={rowClass} onClick={onClick} {...elementProps}>
        {body}
      </Link>
    );
  }
  if (kind === "anchor") {
    return (
      <a data-slot="list-item" href={href} className={rowClass} onClick={onClick} {...elementProps}>
        {body}
      </a>
    );
  }
  if (kind === "button") {
    return (
      <button data-slot="list-item" type="button" className={rowClass} onClick={onClick} {...elementProps}>
        {body}
      </button>
    );
  }
  return (
    <div data-slot="list-item" className={rowClass} {...elementProps}>
      {body}
    </div>
  );
}

/**
 * A group of `ListItem`s. `inset` is a rounded 12px group on the canvas (iOS
 * inset-grouped, Base "list in a card"); `flush` runs edge to edge with no
 * frame, for lists that are the page itself.
 */
export function ListGroup({
  children,
  variant = "inset",
  density = "default",
  className,
  "aria-label": ariaLabel,
  ...props
}: Omit<ComponentProps<"ul">, "children"> & {
  children: ReactNode;
  variant?: "inset" | "flush";
  density?: ListDensity;
}) {
  const items = Children.toArray(children).filter(isValidElement);
  return (
    <ul
      data-slot="list-group"
      data-variant={variant}
      aria-label={ariaLabel}
      className={cn(
        "flex flex-col overflow-hidden",
        "[&>li:last-child>[data-slot=list-item]]:after:hidden",
        variant === "inset" &&
          "rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card) dark:bg-(--surface-card)",
        className,
      )}
      {...props}
    >
      <DensityContext.Provider value={density}>
        {items.map((child, i) => (
          <li key={child.key ?? i}>{child}</li>
        ))}
      </DensityContext.Provider>
    </ul>
  );
}

/**
 * Section heading for the mobile layer: a 20px title and an optional trailing
 * link whose hit area is a full 48px even though the text is small.
 */
export function SectionHeader({
  title,
  action,
  id,
  className,
  as: Tag = "h2",
  density = "default",
  trailing,
}: {
  title: ReactNode;
  action?: { label: string; href: string };
  id?: string;
  className?: string;
  as?: "h2" | "h3";
  /** `compact`: 20px title on phones, 18px from `lg` up. */
  density?: ListDensity;
  /** Non-link trailing content (a count, a status). */
  trailing?: ReactNode;
}) {
  return (
    <div data-slot="section-header" className={cn("flex min-h-12 items-end justify-between gap-3", density === "compact" && "lg:min-h-10", className)}>
      <Tag id={id} className={cn("m-heading-sm text-(--text-heading)", density === "compact" && "lg:m-label-lg")}>
        {title}
      </Tag>
      {action ? (
        <Link
          href={action.href}
          className="-mr-3 inline-flex min-h-12 shrink-0 items-center rounded-(--m-radius-md) px-3 m-label-sm text-(--text-link) hover:text-(--text-link-hover) focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-(--focus-ring)"
        >
          {action.label}
        </Link>
      ) : trailing ? (
        <span className="flex shrink-0 items-center gap-2 m-label-sm text-(--text-muted)">{trailing}</span>
      ) : null}
    </div>
  );
}
