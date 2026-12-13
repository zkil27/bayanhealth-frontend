import { Suspense } from "react";

import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { OtherPathNote } from "@/features/booking/components/patient/BookingPathChooser";
import { DoctorSearchPanel } from "@/features/booking/components/patient/DoctorSearchPanel";
import { EmergencyNote } from "@/features/booking/components/BrandUI";
import { ON_DEMAND_WAIT_ESTIMATE } from "@/features/booking/constants/bookingConstants";
import { DoctorListLoading } from "@/features/booking/components/patient/DoctorSearchView";

/**
 * `/patient/booking/search` — the scheduled path: the doctor directory.
 */
export default function Page() {
  return (
    <div className="flex min-h-full w-full flex-col justify-start">
      <PatientPageHeader
        title="Book for later"
        backHref="/patient/booking"
      />

      {/* One 16px gutter on phones; children add no insets of their own. */}
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-y-4 px-4 pt-1 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] sm:px-6 md:px-8 lg:mx-0 lg:max-w-none lg:pr-8 lg:pb-8 lg:pl-[18rem]">
        <OtherPathNote
          href="/patient/booking/createBooking?mode=on-demand"
          label="Need care now? Consult Now instead"
          detail={`No doctor to choose — ${ON_DEMAND_WAIT_ESTIMATE.toLowerCase()}.`}
        />

        <Suspense fallback={<DoctorListLoading />}>
          <DoctorSearchPanel />
        </Suspense>

        <EmergencyNote />
      </section>
    </div>
  );
}
