import type { ReactNode } from "react";

import { QueryClientProviders } from "@/components/blocks/Providers";
import { NavBar } from "@/features/patient/components/NavBar";
import { SidebarContent } from "@/components/layout/FloatingSidebar";
import { ActiveConsultationBanner } from "@/features/patient/components/ActiveConsultationBanner";
import { cn } from "@/lib/utils";

interface PatientShellProps {
  children: ReactNode;
  className?: string;
}

/**
 * The one app shell every patient-area route renders inside.
 *
 * Overhaul Phase 2 (2026-11-28, DESIGN.md "Layout"):
 * - The ground is the cool `--surface-canvas`, not the cream `.bg-satin`.
 *   Cream and the weave stay on public pages.
 * - The desktop rail is docked in the flow (`lg:flex`, full height, 1px right
 *   border). It was a `fixed` floating island that overlapped the page header
 *   and forced every page to add `lg:pl-[18rem]` clearance.
 * - `<main>` owns the mobile bottom-nav clearance once. Pages no longer add
 *   their own 6rem bottom padding on top of it.
 */
export function PatientShell({ children, className }: PatientShellProps) {
  return (
    <QueryClientProviders>
      <div className="relative flex h-[100dvh] max-h-[100dvh] w-full flex-col overflow-hidden bg-(--surface-canvas) p-0 text-(--text-body)">
        <ActiveConsultationBanner />
        <div className="relative flex min-h-0 w-full flex-1 overflow-hidden">
          <aside
            data-slot="patient-rail"
            className="relative z-30 hidden h-full w-60 shrink-0 flex-col border-r border-(--border-subtle) bg-(--surface-card) px-4 py-5 text-(--text-body) lg:flex"
          >
            <SidebarContent />
          </aside>
          <main
            className={cn(
              "relative z-10 m-0 flex h-full min-h-0 w-full min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto p-0 pb-[calc(6rem+var(--safe-bottom-max))] [&>*]:shrink-0 lg:pb-0",
              className,
            )}
          >
            {children}
          </main>
          <NavBar />
        </div>
      </div>
    </QueryClientProviders>
  );
}
