"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { PATIENT_NAV, isNavItemActive } from "@/components/layout/nav-items";
import { patientChromeFor } from "@/features/patient/lib/patientChrome";

/**
 * The patient mobile bottom bar: a lifted pill, built for mobile Safari.
 *
 * It renders {@link PATIENT_NAV} directly â€” the same destinations, in the same
 * order, on the same white surface as the desktop rail â€” so only layout changes
 * across the breakpoint.
 *
 * Why a lifted pill rather than a bar docked to the bottom edge:
 * - Once Safari's toolbar minimises on scroll, taps in roughly the bottom
 *   20â€“44px reveal Safari's toolbar instead of reaching the page (WebKit bug
 *   194235). Tabs flush to the edge sat in that zone, so a first tap could
 *   silently do nothing. Lifting the pill 12px above the safe area keeps every
 *   tab clear of it.
 * - iOS 26 Safari tints its floating toolbar from fixed bottom elements that
 *   cover most of the bottom edge; a full-width white bar turned it into a
 *   second solid slab. A pill with side gutters does not dominate the edge, and
 *   the fixed element itself carries no background (the opaque surface is an
 *   absolutely positioned child), which keeps Safari's sampling off it.
 * - Opaque, not glass: translucency costs contrast for older eyes, and the
 *   repo bans decorative glassmorphism.
 *
 * Height is 4rem; with the 0.75rem lift the bar clears 4.75rem + safe area.
 * `PatientShell`'s bottom padding and the intake sheet's height account for it.
 */
/*
 * Base pass (CHANGELOG_UI_V5 2026-12-13):
 * - The bar renders only on tab roots (`patientChromeFor`); flow screens use a
 *   top-bar back control and a bottom button dock instead.
 * - One active signal: the sliding pill plus the label weight. The icon
 *   settle animation and the gold dot under the label were dropped, so the
 *   active tab is said once, not three times.
 * - Floating elevation (`--m-elev-float`), declared once; dark mode trades it
 *   for a hairline, since a black shadow on a dark page reads as nothing.
 */
export function NavBar() {
  const pathname = usePathname() ?? "";
  const navItems = PATIENT_NAV.filter((item) => !item.comingSoon);
  const activeIndex = navItems.findIndex((item) => isNavItemActive(pathname, item.href));

  if (!patientChromeFor(pathname).nav) return null;

  return (
    <nav
      aria-label="Patient navigation"
      data-slot="patient-nav-pill"
      className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] z-50 mx-auto h-(--m-nav) max-w-md lg:hidden"
    >
      {/* The visible surface lives on a child so Safari 26 doesn't tint its toolbar from the fixed element. */}
      <span
        aria-hidden
        className="absolute inset-0 rounded-full bg-(--surface-raised) shadow-(--m-elev-float) dark:border dark:border-(--border-subtle) dark:shadow-none"
      />
      <div className="relative flex h-full items-center gap-1 p-1">
        {/*
         * One active pill slides between tabs (250ms, transform only), so the
         * bar shows where you went rather than repainting two tabs. It mounts
         * at its tab, so it never slides in from the edge. Geometry: the row's
         * 4px padding and 4px gaps. Reduced motion: it moves without sliding.
         */}
        {activeIndex >= 0 ? (
          <span
            aria-hidden
            data-slot="patient-nav-indicator"
            className="pointer-events-none absolute inset-y-1 left-1 rounded-full bg-(--surface-accent-soft) transition-[translate] duration-250 ease-(--m-ease-enter) motion-reduce:transition-none"
            style={{
              width: `calc((100% - 0.5rem - ${navItems.length - 1} * 0.25rem) / ${navItems.length})`,
              translate: `calc(${activeIndex} * (100% + 0.25rem)) 0`,
            }}
          />
        ) : null}
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavItemActive(pathname, item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              title={item.title}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group/tab relative flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-full px-1 transition-colors duration-(--m-dur-quick) ease-(--m-ease-move)",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
                active
                  ? "text-(--action-primary)"
                  : "text-(--text-muted) hover:text-(--text-heading)",
              )}
            >
              <Icon
                className="size-6 shrink-0 transition-[scale] duration-(--m-dur-press) ease-(--m-ease-move) group-active/tab:scale-90 motion-reduce:group-active/tab:scale-100"
                strokeWidth={active ? 2.25 : 1.75}
                aria-hidden="true"
              />
              <span className={cn("max-w-full truncate m-label-sm", active ? "font-bold" : "font-medium")}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
