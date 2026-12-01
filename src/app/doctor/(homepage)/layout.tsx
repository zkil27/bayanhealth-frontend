import { Suspense } from "react";

import { SidebarContent } from "@/components/layout/FloatingSidebar";
import { DoctorHeader } from "@/features/doctor/components/header";
import { DoctorMobileNav } from "@/features/doctor/components/DoctorMobileNav";
import { QueryClientProviders } from "@/components/blocks/Providers";
import Loading from "./loading";

/**
 * The whole doctor shell now reads real backend data — the header shows their
 * real schedule and the availability card reads their recorded profile — so the
 * QueryClient lives here rather than being wrapped around individual cards.
 *
 * Navigation is a `sticky` in-flow `<aside>` wrapping {@link SidebarContent}
 * (desktop `lg:` and up). It replaced the `fixed` `FloatingSidebar`, whose
 * out-of-flow positioning forced `<main>` to reserve the rail's width with
 * `lg:pl-28` / `xl:pl-68` clearance padding on top of an `mx-auto` `max-w`
 * cap — offsets that compounded into oversized dead margins on wide displays.
 * The shell is now one `flex … gap-6 p-4` row: the rail beside
 * `<main className="flex-1 min-w-0">`, which fills the remaining width up to a
 * single 1440px cap with an exact 24px gap to the rail and no coordinate math.
 */
export default function DoctorLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <QueryClientProviders>
      {/*
        `lg` and up, the row is pinned to exactly one viewport and only `<main>`
        scrolls — the same shell rule as `PatientShell` — so the dashboard fits
        the screen with the sidebar and content bottoms aligned.
      */}
      {/*
        Below `lg` the rail is replaced by the fixed `DoctorMobileNav`, so
        `<main>` reserves its height (plus the safe-area inset) at the bottom,
        and the taller reservation when the "Return to consult" bar is stacked
        above it — keyed on that bar's `data-slot` via `group-has`.
      */}
      {/*
        `dvh`, not `vh`/`screen`: on iOS Safari and Android Chrome `100vh` is the
        *largest* viewport (toolbars retracted), so a `100vh` shell overflows by
        the toolbar height while they are showing. The bottom reservation uses
        `--safe-bottom-max` (globals.css) so Chrome's edge-to-edge chin does not
        re-lay-out the page as it slides away.
      */}
      {/*
        Overhaul Phase 2 (2026-11-28, DESIGN.md "Layout"): cool canvas instead
        of cream `.bg-satin`; the rail is docked full height with a 1px right
        border instead of a rounded, shadowed island inset 12px from the edges.
        Page gutters live on `<main>` so every doctor screen shares one left
        edge.
      */}
      <div className="group/doctor-shell relative flex min-h-dvh overflow-hidden bg-(--surface-canvas) text-(--text-body) lg:h-dvh">
        <aside
          data-slot="doctor-rail"
          className="relative z-50 hidden h-full w-60 shrink-0 flex-col border-r border-(--border-subtle) bg-(--surface-card) px-4 py-5 text-(--text-body) lg:flex"
        >
          <SidebarContent />
        </aside>
        <main className="relative flex min-w-0 flex-1 flex-col overflow-x-hidden px-3 pt-3 pb-[calc(6rem+var(--safe-bottom-max))] group-has-[[data-slot=live-encounter-return]]/doctor-shell:pb-[calc(10rem+var(--safe-bottom-max))] sm:px-4 sm:pt-4 lg:h-full lg:min-h-0 lg:overflow-y-auto lg:px-6 lg:py-5 lg:group-has-[[data-slot=live-encounter-return]]/doctor-shell:pb-5">
          <DoctorHeader />
          <Suspense fallback={<Loading />}>{children}</Suspense>
        </main>
        <DoctorMobileNav />
      </div>
    </QueryClientProviders>
  );
}
