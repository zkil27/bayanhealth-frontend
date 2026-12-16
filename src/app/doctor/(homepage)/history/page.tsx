import { CompletedConsultations } from "@/features/doctor/components/consultations/CompletedConsultations";

export default function Page() {
  return (
    <div className="mx-auto flex h-full min-h-0 w-full min-w-0 max-w-5xl flex-col gap-4 px-1 pt-1 pb-6 sm:px-6 md:px-8">
      {/* --------------------------------- clinical page header -- */}
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display m-heading-sm text-(--text-heading) lg:m-heading-md">
            Consultation history
          </h1>
          <p className="m-body-sm text-(--text-muted)">
            Archive of completed clinical encounters, patient documentation, and post-consultation charts.
          </p>
        </div>
      </div>

      {/* --------------------------------- main consultations view -- */}
      <div className="min-h-0 w-full flex-1">
        <CompletedConsultations />
      </div>
    </div>
  );
}
