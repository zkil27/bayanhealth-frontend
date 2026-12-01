import Link from "next/link";
import { AppLogo } from "@/components/primitives/Logo/AppLogo";
import { ConfirmEmailForm } from "./forms/ConfirmEmailForm";
import { ForgotPasswordForm } from "./forms/ForgotPasswordForm";
import { SignInForm } from "./forms/SignInForm";
import { SignUpFlow } from "./SignUpFlow";

interface AuthBoxProps {
  type: "sign up" | "sign in" | "forgot password" | "confirm";
}

/**
 * The one auth card. Height follows its content and the page scrolls
 * naturally: the old fixed `h-[660px] overflow-hidden` card clipped fields
 * when the phone keyboard opened or text zoom was 125%+.
 */
export function AuthBox({ type }: AuthBoxProps) {
  const isSignIn = type === "sign in";
  const isReset = type === "forgot password";
  const isConfirm = type === "confirm";

  return (
    <div className="mx-auto flex w-full max-w-md flex-col sm:max-w-lg">
      {/* Centered Brand Logo above the card on the warm satin background */}
      <div className="flex shrink-0 justify-center pb-3 sm:pb-4">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-(--radius-control) transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          <AppLogo type="withText" width={150} height={30} />
        </Link>
      </div>

      {/* Main Card: solid surface, crisp border, content-driven height */}
      <div
        data-slot="auth-card"
        className="flex w-full flex-col rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-card) px-5 py-6 shadow-(--shadow-card) sm:px-8 sm:py-8"
      >
        {isReset ? (
          <ForgotPasswordForm />
        ) : isConfirm ? (
          <ConfirmEmailForm />
        ) : isSignIn ? (
          <>
            <SignInForm />

            <div className="mt-6 flex flex-col gap-1.5 border-t border-(--border-subtle) pt-4 text-center">
              <p className="text-center text-sm text-(--text-muted)">
                New to BayanHealth?{" "}
                <Link
                  href="/signUp"
                  className="inline-flex min-h-11 items-center font-semibold text-(--text-heading) hover:text-(--text-link-hover) hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <p className="text-center text-xs text-(--text-subtle)">
                By signing in, you agree to our{" "}
                <Link href="/privacy" className="underline hover:text-(--text-muted)">
                  Privacy Policy
                </Link>
                .
              </p>
            </div>
          </>
        ) : (
          <SignUpFlow />
        )}
      </div>
    </div>
  );
}
