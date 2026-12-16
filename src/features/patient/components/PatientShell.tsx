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
 */
export function PatientShell({ children, className }: PatientShellProps) {
  return (
    <QueryClientProviders>
      <div className="bg-satin relative flex h-[100dvh] max-h-[100dvh] w-full flex-col overflow-hidden p-0 text-(--text-body)">
        <div data-slot="patient-shell" data-surface="patient" className="relative flex flex-1 min-h-0 w-full overflow-hidden">
          <aside className="fixed left-4 top-3 bottom-3 z-30 hidden w-60 flex-col justify-between rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-raised) p-5 text-(--text-body) shadow-lg lg:flex">
            <SidebarContent />
          </aside>
          {/*
            Bottom clearance is computed from what is actually docked
            (globals.css, "Patient shell bottom clearance"): the tab bar, plus
            the live-consultation dock when it shows on a phone. Flow screens
            have neither, so their own button dock sits flush at the bottom.
          */}
          <main
            data-slot="patient-shell-main"
            className={cn(
              // No `bg-satin` here (2026-12-14): on a scroll container its pattern
              // layer is one screen tall, so everything below the first screen
              // showed plain cream. The shell's own `bg-satin` above covers the
              // whole viewport and shows through this transparent scroller.
              "relative z-10 flex min-w-0 w-full flex-1 flex-col [&>*]:shrink-0 overflow-y-auto overflow-x-hidden p-0 m-0 h-full min-h-0",
              className,
            )}
          >
            {children}
          </main>
          <ActiveConsultationBanner />
          <NavBar />
        </div>
      </div>
    </QueryClientProviders>
  );
}
