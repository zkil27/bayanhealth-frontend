import type { ReactNode } from "react";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";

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
      <section className="mx-auto flex w-full max-w-lg flex-col gap-4 px-4 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:px-6 md:max-w-3xl md:px-8 lg:mx-0 lg:max-w-[calc(48rem+18rem)] lg:pr-8 lg:pb-8 lg:pl-[18rem]">
        <div className="rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4 md:p-6">
          {children}
        </div>
      </section>
    </div>
  );
}
