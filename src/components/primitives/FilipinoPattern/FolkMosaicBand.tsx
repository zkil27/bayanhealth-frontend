import { useId } from "react";

import { cn } from "@/lib/utils";

export type FolkMosaicVariant = "header" | "divider" | "trim";

interface FolkMosaicBandProps {
  variant?: FolkMosaicVariant;
  className?: string;
}

/**
 * Modular Filipino folk-geometric frieze built strictly from universal
 * geometric primitives (Araw sunburst arcs, Alon sea waves, Dahon leaf
 * chevrons, and Banderitas diamonds).
 *
 * - `header`: low-contrast decorative trailing motif for `--teal-750` patient
 *   bars; never lowers white header text contrast.
 * - `divider`: crisp editorial tile ribbon separating major landing bands or
 *   crowning the footer.
 * - `trim`: 4px geometric color rhythm accent bar for sidebars and command bars.
 */
export function FolkMosaicBand({
  variant = "divider",
  className,
}: FolkMosaicBandProps) {
  const patternId = useId().replace(/:/g, "");

  if (variant === "trim") {
    return (
      <div
        aria-hidden="true"
        data-slot="folk-mosaic-trim"
        className={cn("flex h-1 w-full overflow-hidden rounded-full", className)}
      >
        <span className="flex-[2] bg-(--teal-700)" />
        <span className="flex-1 bg-(--folk-lagoon-accent)" />
        <span className="flex-1 bg-(--folk-sun-accent)" />
        <span className="flex-1 bg-(--folk-coral-accent)" />
        <span className="flex-[1.5] bg-(--navy-700)" />
      </div>
    );
  }

  if (variant === "header") {
    return (
      <div
        aria-hidden="true"
        data-slot="folk-mosaic-header"
        className={cn(
          "pointer-events-none absolute inset-0 overflow-hidden select-none",
          className,
        )}
      >
        {/* Subtle trailing geometric sunburst & wave motif (right edge) */}
        <svg
          viewBox="0 0 320 96"
          fill="none"
          preserveAspectRatio="xMaxYMid slice"
          className="absolute inset-y-0 right-0 h-full w-64 sm:w-80 opacity-25"
        >
          {/* Half Araw sunburst */}
          <path
            d="M272 96 A48 48 0 0 1 320 48 L320 96 Z"
            fill="var(--gold-400)"
          />
          <circle cx="304" cy="80" r="14" fill="var(--white)" fillOpacity="0.45" />
          {/* Geometric Alon scalloped wave tiles */}
          <path
            d="M176 96 A24 24 0 0 1 224 96 Z"
            fill="var(--teal-300)"
            fillOpacity="0.65"
          />
          <path
            d="M224 96 A24 24 0 0 1 272 96 Z"
            fill="var(--white)"
            fillOpacity="0.3"
          />
          {/* Banderitas diamond & chevron tiles */}
          <polygon
            points="200,14 214,28 200,42 186,28"
            fill="var(--coral-300)"
            fillOpacity="0.8"
          />
          <polygon
            points="244,24 256,36 244,48 232,36"
            fill="var(--gold-400)"
            fillOpacity="0.7"
          />
          {/* Modular leaf arcs */}
          <path
            d="M132 0 A32 32 0 0 1 164 32 L132 32 Z"
            fill="var(--white)"
            fillOpacity="0.22"
          />
          <path
            d="M164 0 A32 32 0 0 0 132 32 L164 32 Z"
            fill="var(--lagoon-300)"
            fillOpacity="0.35"
          />
          <circle cx="108" cy="24" r="6" fill="var(--gold-400)" fillOpacity="0.65" />
          <circle cx="108" cy="44" r="4" fill="var(--white)" fillOpacity="0.35" />
        </svg>

        {/* Crisp 3px geometric mosaic bottom hairline */}
        <svg
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-[3px] w-full"
          preserveAspectRatio="none"
        >
          <defs>
            <pattern
              id={`hdr-hairline-${patternId}`}
              width="96"
              height="3"
              patternUnits="userSpaceOnUse"
            >
              <rect x="0" y="0" width="24" height="3" fill="var(--teal-300)" />
              <rect x="24" y="0" width="18" height="3" fill="var(--gold-400)" />
              <rect x="42" y="0" width="18" height="3" fill="var(--coral-300)" />
              <rect x="60" y="0" width="18" height="3" fill="var(--lagoon-300)" />
              <rect x="78" y="0" width="18" height="3" fill="var(--white)" fillOpacity="0.55" />
            </pattern>
          </defs>
          <rect
            width="100%"
            height="3"
            fill={`url(#hdr-hairline-${patternId})`}
            opacity="0.85"
          />
        </svg>
      </div>
    );
  }

  /* variant === "divider": repeating geometric tile frieze */
  return (
    <div
      aria-hidden="true"
      data-slot="folk-mosaic-divider"
      className={cn("h-3 w-full overflow-hidden select-none", className)}
    >
      <svg className="block size-full" preserveAspectRatio="none">
        <defs>
          <pattern
            id={`folk-div-${patternId}`}
            width="120"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            {/* Tile 1: Navy square + Gold quarter sunburst */}
            <rect x="0" y="0" width="24" height="12" fill="var(--navy-700)" />
            <path d="M0 12 A12 12 0 0 1 12 0 L12 12 Z" fill="var(--folk-sun-accent)" />
            <circle cx="18" cy="6" r="2.5" fill="var(--cream-100)" />

            {/* Tile 2: Teal + Lagoon Alon wave */}
            <rect x="24" y="0" width="24" height="12" fill="var(--teal-700)" />
            <path d="M24 12 A12 12 0 0 1 48 12 Z" fill="var(--folk-lagoon-accent)" />
            <path d="M30 12 A6 6 0 0 1 42 12 Z" fill="var(--cream-100)" />

            {/* Tile 3: Coral terracotta + Cream Banderitas diamond */}
            <rect x="48" y="0" width="24" height="12" fill="var(--folk-coral-accent)" />
            <polygon points="60,1 70,6 60,11 50,6" fill="var(--folk-sun-accent)" />
            <circle cx="60" cy="6" r="2" fill="var(--navy-700)" />

            {/* Tile 4: Lagoon + Navy diagonal split */}
            <rect x="72" y="0" width="24" height="12" fill="var(--folk-lagoon-accent)" />
            <polygon points="72,0 96,0 84,12" fill="var(--navy-700)" />
            <circle cx="84" cy="4.5" r="2" fill="var(--teal-300)" />

            {/* Tile 5: Teal + Berry jewel diamond */}
            <rect x="96" y="0" width="24" height="12" fill="var(--teal-750)" />
            <polygon points="108,1 116,6 108,11 100,6" fill="var(--folk-berry-accent)" />
            <polygon points="108,3.5 112,6 108,8.5 104,6" fill="var(--cream-100)" />
          </pattern>
        </defs>
        <rect width="100%" height="12" fill={`url(#folk-div-${patternId})`} />
      </svg>
    </div>
  );
}
