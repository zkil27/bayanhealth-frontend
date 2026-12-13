"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

import { cn } from "@/lib/utils";
import { topBarState } from "./mobile-top-bar-state";

/**
 * Base top bar with a large title (patient mobile layer).
 *
 * A 56px sticky bar on the page ground with a 48px back control and an
 * optional trailing action. The page title is set large under it
 * (`m-heading-lg`). When that title scrolls under the bar, the bar's own
 * small title fades in and a hairline appears, so the screen always says
 * where you are and the back control never scrolls away.
 *
 * Exactly one `<h1>`: the large title when there is one, otherwise the bar
 * title. The bar's copy of a large title is `aria-hidden`.
 *
 * Reduced motion: the bar title and hairline swap without fading.
 */
export function MobileTopBar({
  title,
  backHref,
  backLabel = "Go back",
  action,
  largeTitle = true,
  above,
  below,
  shellOffset = true,
  className,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  action?: ReactNode;
  /** Render the large title under the bar (default). */
  largeTitle?: boolean;
  /** Small context line above the large title (e.g. a desktop breadcrumb). */
  above?: ReactNode;
  /** Content directly under the large title, inside the header block. */
  below?: ReactNode;
  /** Leave room for the patient desktop rail (`lg:pl-[18rem]`). */
  shellOffset?: boolean;
  className?: string;
}) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [sentinelVisible, setSentinelVisible] = useState(true);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => setSentinelVisible(entry?.isIntersecting ?? true),
      // The bar (56px + notch) covers the top of the viewport; the title counts
      // as "gone" once it is under the bar, not once it leaves the screen.
      { rootMargin: "-56px 0px 0px 0px", threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const state = topBarState({ hasLargeTitle: largeTitle, sentinelVisible });
  const gutter = cn("px-4 sm:px-6 md:px-8", shellOffset && "lg:pl-[18rem] lg:pr-8");
  // A tab root has nothing in the bar until the title collapses into it, so the
  // bar overlays the large title instead of spending 56px of empty ground.
  const overlay = largeTitle && !backHref && !action;

  return (
    <>
      <header
        data-slot="mobile-top-bar"
        data-collapsed={state.showDivider ? "" : undefined}
        className={cn(
          "sticky top-0 z-30 w-full pt-[env(safe-area-inset-top,0px)]",
          overlay
            ? cn(
                "pointer-events-none -mb-(--m-topbar) transition-colors duration-(--m-dur-quick) motion-reduce:transition-none",
                state.showDivider ? "bg-(--surface-page)" : "bg-transparent",
              )
            : "bg-(--surface-page)",
          "after:pointer-events-none after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-(--border-subtle) after:opacity-0 after:transition-opacity after:duration-(--m-dur-quick) motion-reduce:after:transition-none",
          state.showDivider && "after:opacity-100",
          className,
        )}
      >
        <div
          className={cn(
            "flex h-(--m-topbar) items-center gap-1",
            gutter,
            // Pull the 48px back target to the screen edge so its glyph aligns with the gutter.
            backHref && "pl-1 sm:pl-3 md:pl-5",
          )}
        >
          {backHref ? (
            <Link
              href={backHref}
              aria-label={backLabel}
              className="flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-heading) m-press hover:bg-(--surface-warm) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              <ArrowLeft className="size-6" strokeWidth={2} aria-hidden />
            </Link>
          ) : null}

          {largeTitle ? (
            <span
              aria-hidden
              className={cn(
                "min-w-0 flex-1 truncate m-label-lg text-(--text-heading) transition-opacity duration-(--m-dur-quick) ease-(--m-ease-move) motion-reduce:transition-none",
                state.showBarTitle ? "opacity-100" : "opacity-0",
                backHref && "pl-1",
              )}
            >
              {title}
            </span>
          ) : (
            <h1 className={cn("min-w-0 flex-1 truncate m-label-lg text-(--text-heading)", backHref && "pl-1")}>
              {title}
            </h1>
          )}

          {action ? <div className="flex shrink-0 items-center gap-1">{action}</div> : null}
        </div>
      </header>

      {largeTitle ? (
        <div
          data-slot="mobile-top-bar-large"
          className={cn("flex w-full flex-col gap-1 pb-3", overlay ? "pt-8 lg:pt-8" : "pt-1", gutter)}
        >
          {above}
          <h1 className="m-heading-lg text-balance text-(--text-heading)">{title}</h1>
          <div ref={sentinelRef} aria-hidden className="h-px w-full" />
          {below}
        </div>
      ) : null}
    </>
  );
}
