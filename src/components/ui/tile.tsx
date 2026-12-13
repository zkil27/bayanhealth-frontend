import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Illustration } from "@/components/primitives/Illustration";
import { ILLUSTRATIONS } from "@/components/primitives/Illustration/registry";

/**
 * Base "shortcut tile" (the Uber home grid). Two sizes:
 *
 * - `lg`: a primary destination. Artwork at the top right, a title and one
 *   line of description. Used two-up for the main paths.
 * - `sm`: a secondary shortcut. Artwork plate above a one-line label that
 *   wraps to two lines instead of truncating.
 *
 * `illustration` names an asset in the Illustration registry. Names that are
 * not registered yet (the Base set waiting on Figma) fall back to the Lucide
 * `icon` on a toned plate, so a missing file never breaks the grid.
 *
 * Elevation is declared once: a 1px border on the canvas, no shadow. Pressed
 * tiles sink to 97% and darken (Base press overlay); reduced motion keeps the
 * darkening only.
 */

export type TileTone = "teal" | "navy" | "lagoon" | "coral" | "sun" | "neutral";

const PLATE: Record<TileTone, string> = {
  teal: "bg-(--folk-teal-bg) text-(--folk-teal-fg)",
  navy: "bg-(--folk-navy-bg) text-(--folk-navy-fg)",
  lagoon: "bg-(--folk-lagoon-bg) text-(--folk-lagoon-fg)",
  coral: "bg-(--folk-coral-bg) text-(--folk-coral-fg)",
  sun: "bg-(--folk-sun-bg) text-(--folk-sun-fg)",
  neutral: "bg-(--surface-sunken) text-(--text-heading) dark:bg-(--surface-raised)",
};

export function isRegisteredIllustration(name: string | undefined): name is keyof typeof ILLUSTRATIONS {
  return Boolean(name) && Object.prototype.hasOwnProperty.call(ILLUSTRATIONS, name as string);
}

export function Tile({
  href,
  title,
  description,
  icon: Icon,
  illustration,
  tone = "teal",
  size = "sm",
  emphasis = false,
  badge,
  className,
  style,
}: {
  href: string;
  title: string;
  description?: ReactNode;
  icon: LucideIcon;
  illustration?: string;
  tone?: TileTone;
  size?: "sm" | "lg";
  /** The one tile that is the screen's main action: brand-tinted ground. */
  emphasis?: boolean;
  /** Small trailing status (e.g. "Soon"), text not colour. */
  badge?: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const art = isRegisteredIllustration(illustration) ? (
    <Illustration name={illustration} size="xs" className={size === "lg" ? "w-16" : "w-11"} />
  ) : (
    <span
      aria-hidden
      className={cn(
        "flex items-center justify-center rounded-(--m-radius-md)",
        size === "lg" ? "size-14" : "size-12",
        PLATE[tone],
      )}
    >
      <Icon className={size === "lg" ? "size-7" : "size-6"} strokeWidth={1.75} />
    </span>
  );

  return (
    <Link
      href={href}
      data-slot="tile"
      data-size={size}
      style={style}
      className={cn(
        "group relative flex rounded-(--m-radius-lg) border outline-none",
        "m-press transition-[scale,box-shadow,border-color] duration-(--m-dur-press) ease-(--m-ease-move) active:scale-[0.97] motion-reduce:active:scale-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
        emphasis
          ? "border-(--folk-teal-border) bg-(--surface-accent-soft) hover:border-(--action-primary) dark:bg-(--folk-teal-bg)"
          : "border-(--border-subtle) bg-(--surface-card) hover:border-(--border-strong)",
        size === "lg"
          ? "min-h-36 flex-col justify-between gap-3 p-4"
          : "min-h-26 flex-col items-center justify-start gap-2 px-1.5 pt-3 pb-2.5 text-center",
        className,
      )}
    >
      {size === "lg" ? (
        <>
          <div className="flex items-start justify-between gap-2">
            {art}
            {badge}
          </div>
          <div className="flex flex-col gap-1">
            <span className="m-label-lg text-(--text-heading)">{title}</span>
            {description ? <span className="m-body-sm text-(--text-muted)">{description}</span> : null}
          </div>
        </>
      ) : (
        <>
          {art}
          <span className="m-label-sm text-balance text-(--text-heading)">{title}</span>
        </>
      )}
    </Link>
  );
}
