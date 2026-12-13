import { cn } from "@/lib/utils";

interface PartitionStampProps {
  /** 2x2 square crest (hero corner / empty state) or 1x4 horizontal mini-strip. */
  layout?: "2x2" | "1x4";
  /** Balanced multi-tone folk palette, teal-navy clinical pair, or quiet muted tint. */
  tone?: "balanced" | "teal-navy" | "quiet";
  className?: string;
}

/**
 * Modular Filipino geometric tile stamp inspired by partition-composition
 * folk printmaking: Araw (sunburst), Alon (sea waves), Sampaguita (4-petal
 * floral geometry), and Dahon (leaf chevron).
 *
 * Pure inline SVG driven by semantic CSS tokens so it adapts cleanly between
 * light and dark surfaces with zero hardcoded hex values.
 */
export function PartitionStamp({
  layout = "2x2",
  tone = "balanced",
  className,
}: PartitionStampProps) {
  const c1 =
    tone === "balanced"
      ? "var(--folk-sun-accent)"
      : tone === "teal-navy"
        ? "var(--teal-700)"
        : "var(--teal-400)";
  const c2 =
    tone === "balanced"
      ? "var(--folk-coral-accent)"
      : tone === "teal-navy"
        ? "var(--folk-lagoon-accent)"
        : "var(--navy-400)";
  const c3 =
    tone === "balanced"
      ? "var(--teal-700)"
      : tone === "teal-navy"
        ? "var(--navy-700)"
        : "var(--teal-300)";
  const c4 =
    tone === "balanced"
      ? "var(--navy-700)"
      : tone === "teal-navy"
        ? "var(--teal-400)"
        : "var(--navy-300)";
  const lightAccent = "var(--cream-100)";

  if (layout === "1x4") {
    return (
      <svg
        aria-hidden="true"
        data-slot="partition-stamp"
        viewBox="0 0 96 24"
        fill="none"
        className={cn("h-5 w-20 shrink-0 select-none", className)}
      >
        {/* Cell 1: Araw quarter sunburst */}
        <rect x="0" y="0" width="22" height="22" rx="5" fill={c1} />
        <path d="M0 22 A18 18 0 0 1 18 4 L18 22 Z" fill={c2} opacity="0.88" />
        <circle cx="11" cy="14" r="4" fill={lightAccent} />

        {/* Cell 2: Alon wave tile */}
        <rect x="24" y="0" width="22" height="22" rx="5" fill={c3} />
        <path d="M24 22 A11 11 0 0 1 46 22 Z" fill={c4} />
        <path d="M29 22 A6 6 0 0 1 41 22 Z" fill={lightAccent} />

        {/* Cell 3: Sampaguita 4-petal bloom */}
        <rect x="48" y="0" width="22" height="22" rx="5" fill={c4} />
        <circle cx="59" cy="6.5" r="3.5" fill={lightAccent} />
        <circle cx="59" cy="15.5" r="3.5" fill={lightAccent} />
        <circle cx="54.5" cy="11" r="3.5" fill={lightAccent} />
        <circle cx="63.5" cy="11" r="3.5" fill={lightAccent} />
        <circle cx="59" cy="11" r="2.6" fill={c1} />

        {/* Cell 4: Dahon chevron */}
        <rect x="72" y="0" width="22" height="22" rx="5" fill={c2} />
        <polygon points="83,3 91,11 83,19 75,11" fill={c3} />
        <circle cx="83" cy="11" r="2.5" fill={lightAccent} />
      </svg>
    );
  }

  return (
    <svg
      aria-hidden="true"
      data-slot="partition-stamp"
      viewBox="0 0 64 64"
      fill="none"
      className={cn("size-12 shrink-0 select-none", className)}
    >
      {/* Top-Left: Araw sunburst */}
      <rect x="2" y="2" width="28" height="28" rx="7" fill={c1} />
      <path d="M2 30 A22 22 0 0 1 24 8 L24 30 Z" fill={c2} opacity="0.85" />
      <circle cx="16" cy="20" r="5" fill={lightAccent} />

      {/* Top-Right: Alon scalloped waves */}
      <rect x="34" y="2" width="28" height="28" rx="7" fill={c3} />
      <path d="M34 30 A14 14 0 0 1 62 30 Z" fill={c4} />
      <path d="M40 30 A8 8 0 0 1 56 30 Z" fill={lightAccent} />
      <circle cx="48" cy="11" r="3" fill={c1} />

      {/* Bottom-Left: Sampaguita geometric flower */}
      <rect x="2" y="34" width="28" height="28" rx="7" fill={c4} />
      <circle cx="16" cy="42.5" r="4.5" fill={lightAccent} />
      <circle cx="16" cy="53.5" r="4.5" fill={lightAccent} />
      <circle cx="10.5" cy="48" r="4.5" fill={lightAccent} />
      <circle cx="21.5" cy="48" r="4.5" fill={lightAccent} />
      <circle cx="16" cy="48" r="3.2" fill={c1} />

      {/* Bottom-Right: Dahon leaf & Banderitas diamond */}
      <rect x="34" y="34" width="28" height="28" rx="7" fill={c2} />
      <polygon points="48,38 58,48 48,58 38,48" fill={c3} />
      <circle cx="48" cy="48" r="3.5" fill={lightAccent} />
    </svg>
  );
}
