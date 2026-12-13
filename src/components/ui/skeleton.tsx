import { cn } from "@/lib/utils"

/**
 * `variant="pulse"` (default) is the original shadcn bone, used by the doctor
 * portal. `variant="shimmer"` is the patient mobile (Base) bone: a static
 * tile with a travelling sheen, which reads as "loading this shape" rather
 * than as a blinking box. Reduced motion keeps the bone and drops the sheen.
 */
function Skeleton({
  className,
  variant = "pulse",
  ...props
}: React.ComponentProps<"div"> & { variant?: "pulse" | "shimmer" }) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden={variant === "shimmer" ? true : undefined}
      className={cn(
        variant === "shimmer"
          ? "m-skeleton"
          : "animate-pulse motion-reduce:animate-none rounded-md bg-secondary/50 dark:bg-muted/70",
        className,
      )}
      {...props}
    />
  )
}

/** One list row's worth of bones: artwork, two text lines. */
function ListItemSkeleton({ withArtwork = true, className }: { withArtwork?: boolean; className?: string }) {
  return (
    <div className={cn("flex min-h-(--m-row-2line) items-center gap-4 px-4 py-3", className)}>
      {withArtwork ? <Skeleton variant="shimmer" className="size-10 shrink-0 rounded-(--m-radius-md)" /> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton variant="shimmer" className="h-4 w-3/5" />
        <Skeleton variant="shimmer" className="h-3.5 w-2/5" />
      </div>
    </div>
  )
}

/** A status / content card's worth of bones: tag, title, line, full-width CTA. */
function CardSkeleton({ withAction = true, className }: { withAction?: boolean; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4",
        className,
      )}
    >
      <Skeleton variant="shimmer" className="h-6 w-28 rounded-(--radius-pill)" />
      <Skeleton variant="shimmer" className="h-7 w-4/5" />
      <Skeleton variant="shimmer" className="h-4 w-full" />
      {withAction ? <Skeleton variant="shimmer" className="mt-1 h-14 w-full rounded-(--radius-pill)" /> : null}
    </div>
  )
}

export { Skeleton, ListItemSkeleton, CardSkeleton }
