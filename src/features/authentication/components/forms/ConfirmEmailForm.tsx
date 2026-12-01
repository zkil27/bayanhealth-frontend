"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, KeyRound, Loader2, MailCheck } from "lucide-react";

import { brandButtonClass } from "@/components/ui/brand";
import { parseSignUpRole } from "@/features/authentication/signup-handoff";
import { CognitoError, confirmSignUp, resendCode } from "@/lib/cognito";

/**
 * Email confirmation step after sign-up (`/confirm`). Moved out of the route
 * file so it sits in the same {@link AuthBox} card as sign-in, sign-up and
 * password reset. Logic is unchanged: it reads `email` and `role` from the
 * query string, confirms with Cognito and sends the person to sign-in.
 */
export function ConfirmEmailForm() {
  const router = useRouter();
  const params = useSearchParams();
  const email = params.get("email")?.trim() ?? "";
  const role = parseSignUpRole(params.get("role"));
  const invalidHandoff = !email || !role;
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
      router.replace("/signIn?verified=1");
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

  return (
    <div className="flex w-full flex-col gap-4">
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          className="flex size-11 shrink-0 items-center justify-center rounded-(--radius-widget) bg-(--surface-accent-soft) text-(--status-available-fg)"
        >
          <MailCheck className="size-5.5" />
        </span>
        <div className="min-w-0">
          <h1 className="font-display text-2xl font-bold tracking-tight text-(--text-heading)">
            Verify your email
          </h1>
          <p className="mt-1 text-base text-(--text-muted)">
            We sent a 6-digit code to{" "}
            <span className="font-semibold [overflow-wrap:anywhere] text-(--text-body)">{email || "your email"}</span>.
          </p>
        </div>
      </div>

      {invalidHandoff ? (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-(--radius-control-lg) border border-(--danger-border) bg-(--danger-bg) px-4 py-3 text-sm text-(--danger-fg)"
        >
          <p className="flex items-start gap-2">
            <AlertTriangle aria-hidden className="mt-0.5 size-4 shrink-0" />
            <span>
              This confirmation link is missing a valid email or account role. To protect your account setup,
              confirmation cannot continue.
            </span>
          </p>
          <Link
            href="/signUp"
            className="inline-flex min-h-11 items-center self-start pl-6 font-semibold underline underline-offset-2"
          >
            Restart signup
          </Link>
        </div>
      ) : (
        <>
          {error && (
            <p
              role="alert"
              className="rounded-(--radius-control-lg) border border-(--danger-border) bg-(--danger-bg) px-4 py-3 text-sm font-medium text-(--danger-fg)"
            >
              {error}
            </p>
          )}
          {info && (
            <p
              role="status"
              className="flex items-center gap-2 rounded-(--radius-control-lg) bg-(--safe-bg) px-4 py-3 text-sm font-medium text-(--safe-fg)"
            >
              <MailCheck aria-hidden className="size-4 shrink-0" />
              {info}
            </p>
          )}
          <form onSubmit={handleConfirm} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-sm font-semibold text-(--text-heading)">Code from the email</span>
              <span className="relative flex items-center">
                <KeyRound
                  aria-hidden
                  className="pointer-events-none absolute left-3.5 size-4 text-(--text-subtle)"
                />
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="6-digit code"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  maxLength={6}
                  className="h-12 w-full rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) pr-4 pl-10 font-mono text-lg tracking-[0.3em] text-(--text-heading) transition-colors outline-none placeholder:font-sans placeholder:text-base placeholder:tracking-normal placeholder:text-(--text-subtle) focus:border-(--action-primary) focus:ring-3 focus:ring-(--focus-ring)/30"
                />
              </span>
            </label>
            <button type="submit" disabled={loading} className={brandButtonClass({ full: true })}>
              {loading ? <Loader2 aria-hidden className="size-4 animate-spin" /> : null}
              {loading ? "Verifying…" : "Verify Email"}
            </button>
          </form>
          <p className="text-center text-sm text-(--text-muted)">
            Didn&apos;t receive a code?{" "}
            <button
              type="button"
              onClick={handleResend}
              className="inline-flex min-h-11 items-center font-semibold text-(--text-link) hover:text-(--text-link-hover) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
            >
              Resend
            </button>
          </p>
          {role === "doctor" && (
            <p className="border-t border-(--border-subtle) pt-3 text-center text-sm text-(--text-muted)">
              After confirmation and sign-in, submit doctor verification materials through the Doctor
              Verification/KYC flow.
            </p>
          )}
        </>
      )}
    </div>
  );
}
