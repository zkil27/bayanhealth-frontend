"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import { PrescriptionVerifyView } from "@/features/prescriptions/components/PrescriptionVerifyView";

/**
 * Public prescription verification route (`/verify`).
 *
 * This page is intentionally PUBLIC — the underlying endpoint is declared
 * `security: []` (PHI-safe) and the public path is wired in the route guard
 * separately. It must render for unauthenticated visitors, so it does NOT read
 * the auth store or require a session.
 *
 * Layout (DESIGN.md): one white card on the public cream page, a labelled back
 * button, and the form and its result inside the card. The form lives in
 * `features/prescriptions`; the arbitrary descendant classes on its wrapper
 * size it for this public, phone-first page (16px textarea, 48px full-width
 * Verify button) without touching that component.
 */
export default function VerifyPage() {
  const router = useRouter();

  // The page renders outside every app shell, so on a phone this is the only
  // way out. A visitor who arrived cold (QR scan, shared link) has no history
  // to go back to, so they land on the home page instead.
  const handleBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  };

  return (
    <section className="mx-auto flex w-full max-w-xl flex-col gap-y-4 px-4 py-6 sm:py-10">
      <button
        type="button"
        onClick={handleBack}
        aria-label="Go back"
        className="inline-flex min-h-12 items-center gap-2 self-start rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) px-4 text-base font-semibold text-(--text-heading) transition-colors hover:border-(--border-strong) hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
      >
        <ArrowLeft aria-hidden className="size-5" strokeWidth={1.75} />
        Back
      </button>

      <div
        data-slot="verify-card"
        className="flex flex-col gap-5 rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) p-5 shadow-(--shadow-card) sm:p-6"
      >
        <header className="flex items-start gap-3">
          <span
            aria-hidden
            className="flex size-11 shrink-0 items-center justify-center rounded-(--radius-widget) bg-(--surface-accent-soft) text-(--status-available-fg)"
          >
            <ShieldCheck className="size-5.5" />
          </span>
          <div className="flex min-w-0 flex-col gap-y-1">
            <h1 className="font-display text-2xl font-bold tracking-tight text-(--text-heading)">
              Verify a prescription
            </h1>
            <p className="text-base leading-relaxed text-(--text-muted)">
              Enter the verification code from a prescription to confirm it was
              issued by a licensed provider on Bayan Health. No sign-in required —
              only the verification result is shown.
            </p>
          </div>
        </header>

        <div className="border-t border-(--border-subtle) pt-5 [&_[data-slot=label]]:text-sm [&_[data-slot=label]]:font-semibold [&_[data-slot=label]]:text-(--text-heading) [&_#verification-code-help]:text-sm [&_button[type=submit]]:h-12 [&_button[type=submit]]:w-full [&_button[type=submit]]:self-stretch [&_button[type=submit]]:rounded-(--radius-control-lg) [&_button[type=submit]]:text-base [&_textarea]:min-h-24 [&_textarea]:rounded-(--radius-control-lg) [&_textarea]:text-base">
          <PrescriptionVerifyView />
        </div>
      </div>
    </section>
  );
}
