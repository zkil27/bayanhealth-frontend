import { DoctorProfileView } from "@/features/doctor/components/profile/DoctorProfileView";

// The doctor shell's `<main>` owns the gutters; the column hugs its content.
export default function Page() {
  return (
    <section className="mx-auto flex w-full min-w-0 max-w-5xl flex-col pb-6">
      <DoctorProfileView />
    </section>
  );
}
