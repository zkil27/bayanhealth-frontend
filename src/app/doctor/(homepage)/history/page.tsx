import { CompletedConsultations } from "@/features/doctor/components/consultations/CompletedConsultations";

// The doctor shell's `<main>` owns the page gutters, so this column adds none
// of its own, and it hugs its content instead of stretching to the viewport.
export default function Page() {
  return (
    <div className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-5 pb-6">
      {/* --------------------------------- clinical page header -- */}
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl leading-tight font-bold tracking-tight text-(--text-heading)">
          Consultation history
        </h1>
        <p className="text-sm text-(--text-muted)">
          Archive of completed clinical encounters, patient documentation, and post-consultation charts.
        </p>
      </div>

      {/* --------------------------------- main consultations view -- */}
      <CompletedConsultations />
    </div>
  );
}
