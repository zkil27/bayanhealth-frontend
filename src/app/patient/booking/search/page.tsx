import { Suspense } from "react";

import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { OtherPathNote } from "@/features/booking/components/patient/BookingPathChooser";
import { DoctorSearchPanel } from "@/features/booking/components/patient/DoctorSearchPanel";
import { EmergencyNote } from "@/features/booking/components/BrandUI";
import { ON_DEMAND_WAIT_ESTIMATE } from "@/features/booking/constants/bookingConstants";
import { patientPageClass } from "@/features/patient/components/PatientPage";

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

      <section className={patientPageClass("wide", "gap-4")}>
        <OtherPathNote
          href="/patient/booking/createBooking?mode=on-demand"
          label="Need care now? Consult Now instead"
          detail={`No doctor to choose — ${ON_DEMAND_WAIT_ESTIMATE.toLowerCase()}.`}
        />

        <Suspense fallback={null}>
          <DoctorSearchPanel />
        </Suspense>

        <EmergencyNote />
      </section>
    </div>
  );
}
