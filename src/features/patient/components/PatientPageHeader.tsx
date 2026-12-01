import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { PatientBreadcrumb } from "@/features/patient/components/Breadcrumb";

interface PatientPageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  backHref?: string;
  className?: string;
}

/**
 * Shared Patient Page Header with the brand green top bar.
 *
 * Renders the top green bar (`--teal-700`) across patient sub-pages
 * (My Health, Book, Chat, Profile) expanding all the way edge-to-edge
 * with no outer padding, border, or margin.
 */
export function PatientPageHeader({
  title,
  action,
  backHref,
  className,
}: PatientPageHeaderProps) {
  // Overhaul Phase 2 (2026-11-28): a quiet white header with a 1px rule and a
  // navy title, replacing the solid teal slab with white text. One teal fill
  // per region is reserved for the page's primary action (DESIGN.md). The
  // content column matches `patientPageClass` so the title, breadcrumb and
  // page content share one left edge now that the rail is docked.
  return (
    <header
      data-slot="patient-page-header"
      className={cn(
        "m-0 w-full border-b border-(--border-subtle) bg-(--surface-card) p-0 pt-[env(safe-area-inset-top,0px)]",
        className,
      )}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-1 px-4 py-3 sm:px-6 lg:px-8 lg:py-4">
        <PatientBreadcrumb variant="header" />
        <div className="flex min-h-12 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            {backHref && (
              <Link
                href={backHref}
                aria-label="Go back"
                className="flex size-12 shrink-0 items-center justify-center rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) text-(--text-heading) transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
              >
                <ArrowLeft className="size-5" strokeWidth={2} />
              </Link>
            )}
            <h1 className="truncate font-display text-[22px] leading-tight font-bold tracking-[-0.01em] text-(--text-heading) sm:text-[24px] md:text-[26px]">
              {title}
            </h1>
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      </div>
    </header>
  );
}
