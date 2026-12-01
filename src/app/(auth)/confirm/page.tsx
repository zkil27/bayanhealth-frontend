"use client";

import { Suspense } from "react";

import { AuthBox } from "@/features/authentication/components/AuthBox";

/**
 * Email confirmation after sign-up. Renders in the same `AuthBox` card as the
 * other auth pages; the form itself lives in
 * `features/authentication/components/forms/ConfirmEmailForm.tsx`.
 */
export default function ConfirmPage() {
  return (
    <Suspense>
      <div className="flex w-full flex-1 flex-col items-center justify-end sm:justify-center">
        <AuthBox type="confirm" />
      </div>
    </Suspense>
  );
}
