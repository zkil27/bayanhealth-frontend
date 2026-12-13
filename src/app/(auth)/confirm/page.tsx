"use client";

import { Suspense, useCallback, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

import { MailCheck } from "lucide-react";

import AppButton from "@/components/primitives/AppButton";
import { FolkMosaicBand } from "@/components/primitives/FilipinoPattern";
import { OnboardingCompleteScene } from "@/components/primitives/MotionMoments";
import { parseSignUpRole } from "@/features/authentication/signup-handoff";
import { CognitoError, confirmSignUp, resendCode } from "@/lib/cognito";

function ConfirmForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email")?.trim() ?? "";
  const role = parseSignUpRole(params.get("role"));
  const invalidHandoff = !email || !role;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);

  const handleProceedToSignIn = useCallback(() => {
    router.replace("/signIn?verified=1");
  }, [router]);

  const handleConfirm = async (event: React.FormEvent) => {
    event.preventDefault();
    if (invalidHandoff) {
      setError("This confirmation link is incomplete. Please restart signup.");
      return;
    }
    if (!code.trim()) {
      setError("Please enter the verification code.");
      return;
    }

    setError(null);
    setLoading(true);
    try {
      await confirmSignUp(email, code.trim(), role);
      setVerified(true);
    } catch (err) {
      setError(err instanceof CognitoError ? err.message : "Verification failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (invalidHandoff) return;
    setError(null);
    setInfo(null);
    try {
      await resendCode(email);
      setInfo("A new code has been sent to your email.");
    } catch (err) {
      setError(err instanceof CognitoError ? err.message : "Could not resend code.");
    }
  };

  if (verified) {
    return (
      <div className="flex w-full items-center justify-center p-4">
        <div className="relative w-full max-w-md overflow-hidden rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card)">
          <FolkMosaicBand variant="trim" className="rounded-none" />
          <OnboardingCompleteScene
            onContinue={handleProceedToSignIn}
            subtitle={
              role === "doctor"
                ? "Maligayang pagdating! Sign in to submit your PRC credentials and complete KYC verification."
                : "Maligayang pagdating sa BayanHealth! Your account is verified and ready."
            }
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full items-center justify-center p-4">
      <div className="relative w-full max-w-sm space-y-6 overflow-hidden rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-6 shadow-(--shadow-card)">
        <FolkMosaicBand variant="trim" className="absolute inset-x-0 top-0 rounded-none" />
        <div className="pt-1 text-center">
          <div className="mx-auto mb-3 w-fit rounded-2xl border border-(--folk-teal-border) bg-(--folk-teal-bg) p-4 text-(--folk-teal-fg)">
            <MailCheck aria-hidden className="size-8" />
          </div>
          <h2 className="m-heading-md text-(--text-heading)">Verify your email</h2>
          <p className="mt-1 m-body-md text-(--text-muted)">
            We sent a 6-digit code to <span className="font-semibold text-(--text-heading)">{email || "your email"}</span>.
          </p>
        </div>

        {invalidHandoff ? (
          <div className="space-y-3 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-3 text-sm text-destructive">
            <p>This confirmation link is missing a valid email or account role. To protect your account setup, confirmation cannot continue.</p>
            <Link href="/signUp" className="font-medium underline">Restart signup</Link>
          </div>
        ) : (
          <>
            {error && <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</p>}
            {info && <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">{info}</p>}
            <form onSubmit={handleConfirm} className="space-y-4">
              <input
                type="text"
                inputMode="numeric"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(event) => setCode(event.target.value)}
                maxLength={6}
                className="h-14 w-full rounded-(--m-radius-md) border border-(--border-default) bg-(--surface-raised) px-3 text-center text-2xl font-semibold tracking-[0.4em] tabular-nums text-(--text-heading) placeholder:text-(--text-subtle) focus-visible:border-(--focus-ring) focus-visible:ring-2 focus-visible:ring-(--focus-ring)/40 focus-visible:outline-none"
              />
              <AppButton type="submit" variant="primary" shape="pill" className="h-(--m-target-lg) w-full text-base font-bold" disabled={loading}>
                {loading ? "Verifying…" : "Verify Email"}
              </AppButton>
            </form>
            <p className="text-center text-sm text-muted-foreground">
              Didn&apos;t receive a code? <button type="button" onClick={handleResend} className="inline-flex min-h-12 items-center px-2 font-semibold text-(--text-link) underline-offset-4 hover:underline">Resend</button>
            </p>
            {role === "doctor" && <p className="text-center text-sm text-muted-foreground">After confirmation and sign-in, submit doctor verification materials through the Doctor Verification/KYC flow.</p>}
          </>
        )}
      </div>
    </div>
  );
}

export default function ConfirmPage() {
  return <Suspense><ConfirmForm /></Suspense>;
}
