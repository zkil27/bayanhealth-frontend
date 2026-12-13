import type { ReactNode } from "react";
import { PatientBreadcrumb } from "@/features/patient/components/Breadcrumb";
import { MobileTopBar } from "@/components/ui/mobile-top-bar";

interface PatientPageHeaderProps {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  backHref?: string;
  className?: string;
}

/**
 * Shared patient page header: the Base top bar with a large title.
 *
 * Patient mobile layer (CHANGELOG_UI_V5 2026-12-13): the teal band with its
 * mosaic is now reserved for the patient home, where it is the signature
 * moment. Every other screen gets a light, sticky 56px bar on the page ground
 * with a 48px back control, and the title set large under it. The title moves
 * into the bar once it scrolls under it, so the back control and the screen
 * name never scroll away on long pages.
 *
 * Props are unchanged. `subtitle` is accepted but, as before, not rendered.
 * `action` should be a 48px control styled for a light surface.
 * The desktop breadcrumb sits above the large title (lg and up only).
 */
export function PatientPageHeader({
  title,
  action,
  backHref,
  className,
}: PatientPageHeaderProps) {
  return (
    <MobileTopBar
      title={title}
      backHref={backHref}
      action={action}
      above={<PatientBreadcrumb variant="inline" />}
      className={className}
    />
  );
}
