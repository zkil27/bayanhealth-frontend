import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { MobileBaseSpecimen } from "./MobileBaseSpecimen";

export const metadata: Metadata = {
  title: "Patient mobile layer — BayanHealth",
};

/**
 * Specimen of the patient mobile layer (Base-structured): type ramp, shape,
 * elevation, list rows, tiles, the button dock and the large-title top bar.
 * Design scaffolding only; not linked from navigation and never in production.
 */
export default function MobileBaseSpecimenPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <MobileBaseSpecimen />;
}
