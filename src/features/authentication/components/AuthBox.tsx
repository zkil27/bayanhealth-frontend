import Link from "next/link";
import { AppLogo } from "@/components/primitives/Logo/AppLogo";
import { ForgotPasswordForm } from "./forms/ForgotPasswordForm";
import { SignInForm } from "./forms/SignInForm";
import { SignUpFlow } from "./SignUpFlow";
import { cn } from "@/lib/utils";

interface AuthBoxProps {
  type: "sign up" | "sign in" | "forgot password";
}

export function AuthBox({ type }: AuthBoxProps) {
  const isSignIn = type === "sign in";
  const isReset = type === "forgot password";

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-end px-0 pt-1 sm:max-w-lg sm:justify-center sm:py-2">
      {/* Centered Brand Logo above the card on the warm satin background */}
      <div className="flex justify-center pb-2 sm:pb-3 shrink-0">
        <Link href="/" className="transition-opacity hover:opacity-80">
          <AppLogo type="withText" width={150} height={30} />
        </Link>
      </div>

      {/* Main Card: Consistent container size with solid surface and crisp border */}
      <div
        className={cn(
          // Phones: a full-bleed sheet rising from the bottom (24px top corners,
          // Base sheet radius), so the form sits in the thumb zone. Heights are
          // minimums, never fixed, so long steps and the keyboard never clip.
          "flex w-full flex-col justify-between border border-(--border-subtle) bg-(--surface-card) px-5 pt-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-(--m-elev-sheet)",
          "max-sm:rounded-t-(--m-radius-sheet) max-sm:border-x-0 max-sm:border-b-0",
          "sm:rounded-(--m-radius-lg) sm:px-6 sm:py-5 sm:shadow-(--shadow-card)",
          isSignIn || isReset ? "sm:min-h-[520px]" : "min-h-[min(600px,calc(100dvh-5rem))] sm:min-h-[685px]",
        )}
      >
        {isReset ? (
          <div className="flex flex-1 flex-col justify-center">
            <ForgotPasswordForm />
          </div>
        ) : isSignIn ? (
          <>
            <div className="flex flex-1 flex-col justify-center">
              <SignInForm />
            </div>

            <div className="mt-3 shrink-0 flex flex-col gap-1 border-t border-(--border-subtle) pt-2.5 text-center">
              <p className="text-center m-body-sm text-(--text-muted)">
                New to BayanHealth?{" "}
                <Link
                  href="signUp"
                  className="inline-flex min-h-12 items-center font-semibold text-(--text-heading) underline-offset-4 hover:text-(--text-link-hover) hover:underline"
                >
                  Create an account
                </Link>
              </p>

              <p className="text-center m-caption text-(--text-subtle)">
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
