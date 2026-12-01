import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Live brand primitives (UI master overhaul, Phase 1, 2026-11-28).
 *
 * Extracted from `features/patient/components/redesign/primitives.tsx`, which
 * live Patient, Auth and Doctor screens had been importing from a mockup
 * folder. That file now re-exports these and keeps only its preview-only
 * frames. Styling follows DESIGN.md: 10px corners on 44px+ buttons (pill only
 * on Landing), flat fills with no hover lift, 12px cards with a 1px border and
 * a neutral shadow, cool neutral tracks on signed-in surfaces.
 *
 * Presentation only: no data fetching or navigation logic.
 */

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)";

/* ------------------------------------------------------------------ Button -- */

type ButtonVariant = "primary" | "outline" | "danger" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

const buttonBySize: Record<ButtonSize, string> = {
  sm: "h-11 px-5 text-[15px]",
  md: "h-12 px-5 text-[16px]",
  lg: "h-[52px] px-6 text-[16px]",
};

const buttonByVariant: Record<ButtonVariant, string> = {
  primary:
    "bg-(--action-primary) text-(--action-primary-text) hover:bg-(--action-primary-hover) active:bg-(--action-primary-active)",
  outline:
    "border border-(--border-default) bg-(--surface-card) text-(--text-heading) hover:border-(--border-strong) hover:bg-muted",
  danger:
    "bg-(--danger-border) text-(--text-on-brand) hover:bg-(--red-700)",
  ghost: "text-(--text-muted) hover:bg-muted hover:text-(--text-heading)",
};

/** Shared class string for {@link BrandButton} and {@link BrandLinkButton}. */
export function brandButtonClass({
  variant = "primary",
  size = "md",
  full,
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  className?: string;
} = {}) {
  return cn(
    "relative inline-flex items-center justify-center gap-2 rounded-(--radius-control-lg) font-semibold select-none [&_svg]:size-[18px] [&_svg]:shrink-0",
    // Colour shift plus a 1px press sink. The old hover lift
    // (-translate-y-0.5 + a deeper shadow) is retired: buttons do not float.
    "transition-[color,background-color,border-color,translate] duration-(--dur-fast) ease-(--ease-out) active:translate-y-px motion-reduce:active:translate-y-0",
    // Disabled reads as disabled through the flat grey tokens, not by fading
    // the label to an unreadable 50%.
    "disabled:cursor-not-allowed disabled:border-transparent disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg) disabled:active:translate-y-0",
    buttonBySize[size],
    buttonByVariant[variant],
    full && "w-full",
    focusRing,
    className,
  );
}

export function BrandButton({
  variant = "primary",
  size = "md",
  full,
  iconLeft,
  iconRight,
  className,
  children,
  ...props
}: ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}) {
  return (
    <button
      className={brandButtonClass({ variant, size, full, className })}
      {...props}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}

/** A Next `Link` styled as a {@link BrandButton}, for wired CTAs. */
export function BrandLinkButton({
  href,
  variant = "primary",
  size = "md",
  full,
  iconLeft,
  iconRight,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  full?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={brandButtonClass({ variant, size, full, className })}
      {...props}
    >
      {iconLeft}
      {children}
      {iconRight}
    </Link>
  );
}

/* --------------------------------------------------------------- IconBadge -- */

type BadgeTone =
  | "teal"
  | "tealSolid"
  | "navy"
  | "navySolid"
  | "red"
  | "redSolid"
  | "neutral"
  | "cream";

const iconBadgeByTone: Record<BadgeTone, string> = {
  teal: "bg-(--surface-accent-soft) text-(--status-available-fg)",
  tealSolid: "bg-(--action-primary) text-(--action-primary-text)",
  navy: "bg-(--surface-brand-soft) text-(--text-heading)",
  navySolid: "bg-(--surface-brand) text-(--text-on-brand)",
  red: "bg-(--danger-bg) text-(--danger-fg)",
  redSolid: "bg-(--danger-border) text-(--text-on-brand)",
  neutral: "bg-(--gray-bg) text-(--gray-fg)",
  // Kept for API stability; renders as a bordered white badge.
  cream: "bg-(--surface-card) border border-(--border-subtle) text-(--status-available-fg)",
};

export function IconBadge({
  tone = "teal",
  className,
  children,
  ...props
}: ComponentProps<"span"> & { tone?: BadgeTone }) {
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-(--radius-widget) [&_svg]:size-[22px]",
        iconBadgeByTone[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}

/* -------------------------------------------------------------------- Chip -- */

type ChipTone = "safe" | "pending" | "danger" | "neutral" | "info";

const chipByTone: Record<ChipTone, string> = {
  safe: "bg-(--surface-accent-soft) text-(--status-available-fg)",
  pending: "bg-(--status-soon-bg) text-(--status-soon-fg)",
  danger: "bg-(--danger-bg) text-(--danger-fg)",
  neutral: "bg-(--gray-bg) text-(--gray-fg)",
  info: "bg-(--surface-brand-soft) text-(--text-heading)",
};

export function Chip({
  tone = "neutral",
  icon,
  className,
  children,
  ...props
}: ComponentProps<"span"> & { tone?: ChipTone; icon?: ReactNode }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-(--radius-pill) px-2.5 py-1 text-[13px] font-semibold [&_svg]:size-3.5",
        chipByTone[tone],
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------- Card --- */

/**
 * Hover for a card that is itself a link or button: the border darkens and
 * the surface tints. No lift (DESIGN.md "Elevation": nothing floats on hover).
 * Static containers do not take it.
 */
export const cardHoverClass =
  "transition-colors duration-(--dur-base) ease-(--ease-out) hover:border-(--border-strong) hover:bg-(--ink-050) dark:hover:bg-(--surface-raised)";

type CardVariant = "outlined" | "floating";

const cardByVariant: Record<CardVariant, string> = {
  // Level 1 surface: white, 1px border, a 1–3px neutral shadow.
  outlined:
    "border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)",
  // Kept for API stability. The wide diffuse "floating" shadow is retired, so
  // both variants are the same Level 1 surface.
  floating:
    "border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)",
};

export function Card({
  variant = "outlined",
  className,
  children,
  ...props
}: ComponentProps<"div"> & { variant?: CardVariant }) {
  return (
    <div
      className={cn(
        "rounded-(--radius-card)",
        cardByVariant[variant],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/** Small muted group label, e.g. above a timeline or document group. */
export function SectionLabel({
  className,
  children,
  ...props
}: ComponentProps<"p">) {
  return (
    <p
      className={cn(
        "text-[12px] font-semibold tracking-[0.06em] text-(--text-subtle) uppercase",
        className,
      )}
      {...props}
    >
      {children}
    </p>
  );
}

/* ----------------------------------------------------------------- Avatar --- */

export function Avatar({
  size = 44,
  tone = "brand",
  className,
  children,
}: {
  size?: number;
  /**
   * `brand`: solid navy, for the page greeting where it is the anchor.
   * `soft`: navy tint on a light fill, for list rows where a solid badge per
   * row would pull the eye down the column.
   */
  tone?: "brand" | "soft";
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-(--radius-pill) font-bold",
        tone === "soft"
          ? "bg-(--surface-brand-soft) text-(--text-heading)"
          : "bg-(--surface-brand) text-(--text-on-brand)",
        className,
      )}
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
      }}
    >
      {children}
    </span>
  );
}

/* ---------------------------------------------------------- SegmentedTabs --- */

export interface SegmentedTab<Id extends string = string> {
  id: Id;
  label: string;
}

/**
 * Segmented tab strip: a cool recessed track with a raised white thumb on the
 * active tab. `role="tablist"` / `role="tab"` / `aria-selected`. Tabs are 44px
 * tall (`md`, patient) or 36px (`sm`). Scrolls horizontally when narrow.
 */
export function SegmentedTabs<Id extends string>({
  tabs,
  active,
  onChange,
  size = "md",
  ariaLabel,
  className,
}: {
  tabs: ReadonlyArray<SegmentedTab<Id>>;
  active: Id;
  onChange: (id: Id) => void;
  size?: "sm" | "md";
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={cn(
        "flex w-full min-w-0 gap-1 overflow-x-auto rounded-(--radius-control-lg) bg-muted p-1",
        className,
      )}
      style={{ scrollbarWidth: "none" }}
    >
      {tabs.map(({ id, label }) => {
        const isActive = id === active;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(id)}
            className={cn(
              // Natural width, never truncated: on a narrow phone the track
              // scrolls instead of cutting "Overview" to "Overvi…".
              "flex flex-1 shrink-0 items-center justify-center whitespace-nowrap rounded-(--radius-control) transition-colors duration-(--dur-fast)",
              focusRing,
              size === "sm"
                ? "min-h-9 px-2.5 text-[13px] sm:px-3 sm:text-[14px]"
                : "min-h-11 px-3 text-[14px] sm:px-4 sm:text-[15px]",
              isActive
                ? "bg-(--surface-card) font-semibold text-(--text-heading) shadow-(--shadow-xs)"
                : "font-medium text-(--text-muted) hover:text-(--text-heading)",
            )}
          >
            <span>{label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------ SectionHeading -- */

/**
 * A section title. `tone="accent"` tints it teal. Renders `h2` by default;
 * pass `as` for the right level in context.
 */
export function SectionHeading({
  tone = "heading",
  as: Tag = "h2",
  className,
  children,
  ...props
}: ComponentProps<"h2"> & {
  tone?: "heading" | "accent";
  as?: "h2" | "h3" | "h4";
}) {
  return (
    <Tag
      className={cn(
        "text-[16px] font-bold tracking-[-0.01em]",
        tone === "accent"
          ? "text-(--status-available-fg)"
          : "text-(--text-heading)",
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

/* --------------------------------------------------------------- SeeAllLink -- */

/** The one "see all" affordance: a text link with a trailing arrow, 44px tall. */
export function SeeAllLink({
  href,
  label = "View all",
  className,
}: {
  href: ComponentProps<typeof Link>["href"];
  label?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group -mr-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-(--radius-control) px-2 text-[14px] font-semibold text-(--text-link) transition-colors hover:text-(--text-link-hover)",
        focusRing,
        className,
      )}
    >
      {label}
      <ArrowRight className="size-4 transition-transform duration-(--dur-fast) group-hover:translate-x-0.5 motion-reduce:group-hover:translate-x-0" />
    </Link>
  );
}

/* --------------------------------------------------------------- MetricStat -- */

/**
 * Value / unit / label stat. Renders "Not set" when `value` is undefined so an
 * unknown never reads as a real zero.
 */
export function MetricStat({
  label,
  value,
  unit,
  icon,
  className,
}: {
  label: string;
  value?: string | number;
  unit?: string;
  icon?: ReactNode;
  className?: string;
}) {
  const hasValue = value !== undefined && value !== "";
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <span className="flex items-center gap-1 text-[12px] font-semibold text-(--text-muted)">
        {icon}
        {label}
      </span>
      {hasValue ? (
        <span className="flex items-baseline gap-1 text-[18px] font-bold tabular-nums text-(--text-heading)">
          <span className="truncate">{value}</span>
          {unit ? (
            <span className="text-[12px] font-semibold text-(--text-muted)">
              {unit}
            </span>
          ) : null}
        </span>
      ) : (
        <span className="text-[15px] font-semibold text-(--text-subtle)">
          Not set
        </span>
      )}
    </div>
  );
}

/* ---------------------------------------------------------------- AccentRow -- */

type AccentTone = "teal" | "navy" | "gold" | "violet" | "danger" | "neutral";

const accentDotByTone: Record<AccentTone, string> = {
  teal: "bg-(--status-available-fg)",
  navy: "bg-(--status-pilot-fg)",
  gold: "bg-(--status-soon-fg)",
  violet: "bg-(--widget-care-border)",
  danger: "bg-(--danger-fg)",
  neutral: "bg-(--gray-fg)",
};

/**
 * A list row with a small solid status dot. The 4px coloured leading bar it
 * used to carry is retired (DESIGN.md: no coloured side stripes). `tone`
 * maps to the existing status palette and is never the only signal; the row
 * title and meta carry the words. When `href` is set the row is a link.
 */
export function AccentRow({
  tone = "neutral",
  title,
  meta,
  trailing,
  href,
  className,
}: {
  tone?: AccentTone;
  title: ReactNode;
  meta?: ReactNode;
  trailing?: ReactNode;
  href?: ComponentProps<typeof Link>["href"];
  className?: string;
}) {
  const inner = (
    <>
      <span
        aria-hidden
        className={cn("mt-1.5 size-2 shrink-0 self-start rounded-full", accentDotByTone[tone])}
      />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[14px] font-semibold text-(--text-heading)">
          {title}
        </span>
        {meta ? (
          <span className="mt-0.5 block truncate text-[13px] text-(--text-muted)">
            {meta}
          </span>
        ) : null}
      </span>
      {trailing ? <span className="shrink-0">{trailing}</span> : null}
    </>
  );

  const base =
    "relative flex min-h-12 items-center gap-2.5 rounded-(--radius-widget) border border-(--border-subtle) bg-(--surface-card) px-3 py-2.5";

  if (href) {
    return (
      <Link
        href={href}
        className={cn(base, cardHoverClass, focusRing, className)}
      >
        {inner}
      </Link>
    );
  }
  return <div className={cn(base, className)}>{inner}</div>;
}

/** Brand wordmark used on the sign-in / verify screens. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("font-display font-bold tracking-[-0.01em]", className)}>
      <span className="text-(--text-heading)">Bayan</span>
      <span className="text-(--action-primary)">Health</span>
    </span>
  );
}
