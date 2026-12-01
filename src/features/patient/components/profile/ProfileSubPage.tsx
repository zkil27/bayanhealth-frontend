import type { ReactNode } from "react";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { patientPageClass } from "@/features/patient/components/PatientPage";

/**
 * Shell for the two editors reached from `/patient/profile`: a back control to the
 * settings list, a title, and the editor itself on a card.
 */
export function ProfileSubPage({
  title,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-full w-full flex-col justify-start">
      <PatientPageHeader
        title={title}
        backHref="/patient/profile"
      />
      <section className={patientPageClass("narrow", "gap-4")}>
        <div className="rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) p-4 shadow-(--shadow-card) md:p-6">
          {children}
        </div>
      </section>
    </div>
  );
}
