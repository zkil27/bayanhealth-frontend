import Image from "next/image";

import { cn } from "@/lib/utils";

import { ILLUSTRATIONS, type IllustrationName } from "./registry";

/** Max display width in px. Assets are exported at roughly 2x these (or vector SVG). */
const SIZE_PX = { xs: 64, sm: 96, md: 144, lg: 224 } as const;

export type IllustrationSize = keyof typeof SIZE_PX;

interface IllustrationProps {
  name: IllustrationName;
  size?: IllustrationSize;
  className?: string;
  priority?: boolean;
  /** Optional subtle rounded backing badge for airy empty states. */
  framed?: boolean;
}

/**
 * Decorative brand illustration for empty, success and waiting states.
 *
 * Always `alt=""` and `aria-hidden`: the surrounding heading carries the
 * meaning. Refreshed Figma folk-geometric SVGs (`onDark: true`) render with
 * transparent backgrounds directly on both light and dark surfaces. Legacy
 * navy line-art `.webp` assets sit on a soft framed plate in dark mode so
 * strokes stay legible without glaring white edges.
 */
export function Illustration({
  name,
  size = "md",
  className,
  priority,
  framed = false,
}: IllustrationProps) {
  const asset = ILLUSTRATIONS[name];
  const maxWidth = SIZE_PX[size];
  const ext = asset.format ?? "webp";
  const isSvg = ext === "svg";

  const imageEl = (
    <Image
      src={`/illustrations/${name}.${ext}`}
      alt=""
      aria-hidden="true"
      width={asset.width}
      height={asset.height}
      sizes={`${maxWidth}px`}
      priority={priority}
      unoptimized={isSvg}
      draggable={false}
      style={{ width: "100%", maxWidth, height: "auto" }}
      className={cn(
        "pointer-events-none mx-auto select-none",
        isSvg && "dark:drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]",
        !asset.onDark &&
          "dark:rounded-2xl dark:border dark:border-(--border-subtle) dark:bg-(--cream-100)/90 dark:p-2.5",
        !framed && className,
      )}
    />
  );

  if (!framed) {
    return imageEl;
  }

  return (
    <div
      aria-hidden="true"
      className={cn(
        "mx-auto inline-flex items-center justify-center rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-warm-soft) p-4 dark:bg-(--surface-raised)",
        className,
      )}
    >
      {imageEl}
    </div>
  );
}
