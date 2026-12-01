"use client";

import { useEffect, useRef, useState } from "react";
import { FormProvider } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";

import { createConfirmationPath } from "@/features/authentication/signup-handoff";
import { brandButtonClass } from "@/components/ui/brand";
import { cn } from "@/lib/utils";
import { useSignUpStore } from "../stores/useSignUpStore";
import { useSignUpWizard } from "../hooks/useSignUpWizard";
import { AnimatedSwitcher } from "./AnimatedSwitcher";
import { SignupProgress } from "./SignUpProgress";
import { SignUpConfirm } from "./forms/SignUpConfirm";
import { SignUpCredentials } from "./forms/SignUpCredentials";
import { SignUpProfile } from "./forms/SignUpProfile";
import { SignUpRoleSelection } from "./forms/SignUpRoleSelection";

export function SignUpFlow() {
  const router = useRouter();
  const {
    step,
    role,
    isSubmitting,
    methods,
    handleNext,
    handleBack,
    isFirstStep,
    isLastStep,
    isValid,
  } = useSignUpWizard();
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const prevStepRef = useRef(step);

  useEffect(() => {
    return () => useSignUpStore.getState().resetSignUp();
  }, []);

  useEffect(() => {
    setDirection(prevStepRef.current < step ? "right" : "left");
    prevStepRef.current = step;
  }, [step]);

  const handleContinue = async () => {
    if (step === 1 && role === "doctor") {
      router.push("/signIn");
      return;
    }
    setSubmissionError(null);
    try {
      const handoff = await handleNext();
      if (handoff) {
        router.replace(createConfirmationPath(handoff));
      }
    } catch (error) {
      setSubmissionError(
        error instanceof Error ? error.message : "Registration failed. Please try again.",
      );
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <SignUpRoleSelection />;
      case 2:
        return <SignUpCredentials isSubmitting={isSubmitting} />;
      case 3:
        return role ? <SignUpProfile role={role} isSubmitting={isSubmitting} /> : null;
      case 4:
        return role ? <SignUpConfirm role={role} isSubmitting={isSubmitting} /> : null;
      default:
        return null;
    }
  };

  const stepTitle = ["Choose Your Role", "Create Account", "Complete Profile", "Confirm & Submit"][step - 1] ?? "";
  const stepDescription = [
    "Choose whether you are a patient or doctor.",
    "Enter your email and password.",
    // Was "Profile details are saved locally on your device.", which is not
    // true: `useSignUpStore.submitSignUp()` discards the profile fields.
    "Tell us how to address you.",
    "Account creation submits only your email, password, and selected role.",
  ][step - 1] ?? "";

  return (
    <FormProvider {...methods}>
      {/*
        Content-driven height. The old card was a fixed 660px with a
        "strictly non-scrollable" content area, which clipped fields when the
        phone keyboard opened or text zoom was 125%+. Now the page scrolls and
        the action bar follows the last field, so it is always reachable.
      */}
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex w-full flex-col"
      >
        {/* Step Progress & Header */}
        <div className="flex flex-col gap-3">
          <SignupProgress step={step} role={role} />

          <div className="pt-1 text-center">
            <h2 className="font-display text-2xl leading-tight font-bold tracking-tight text-(--text-heading)">
              {stepTitle}
            </h2>
            {stepDescription && (
              <p className="mt-1 text-base leading-normal text-(--text-muted)">
                {stepDescription}
              </p>
            )}
          </div>

          {submissionError && (
            <p
              role="alert"
              className="rounded-(--radius-control-lg) border border-(--danger-border) bg-(--danger-bg) px-4 py-3 text-sm font-medium text-(--danger-fg)"
            >
              {submissionError}
            </p>
          )}
        </div>

        {/* Step content: natural height, never clipped */}
        <div className="py-5">
          <AnimatedSwitcher direction={direction} key={step}>
            <div className="w-full">{renderStep()}</div>
          </AnimatedSwitcher>
        </div>

        {/* Action bar & Sign-In Link */}
        <div className="border-t border-(--border-subtle) pt-4">
          <div
            className={cn(
              "flex w-full items-center gap-3",
              isFirstStep ? "justify-center" : "justify-between",
            )}
          >
            {!isFirstStep && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className={brandButtonClass({ variant: "outline" })}
              >
                <ArrowLeft aria-hidden />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleContinue}
              disabled={isSubmitting || (step === 1 ? !role : !isValid)}
              className={brandButtonClass({
                className: isFirstStep ? "w-full" : "flex-1 px-8 sm:flex-initial",
              })}
            >
              {isSubmitting ? (
                <>
                  <Loader2 aria-hidden className="animate-spin" />
                  Submitting…
                </>
              ) : isLastStep ? (
                <>
                  <Check aria-hidden />
                  Complete
                </>
              ) : (
                <>
                  Next
                  <ArrowRight aria-hidden />
                </>
              )}
            </button>
          </div>

          <p className="mt-2 text-center text-sm text-(--text-muted)">
            Already have an account?{" "}
            <Link
              href="/signIn"
              className="inline-flex min-h-11 items-center font-semibold text-(--text-heading) hover:text-(--text-link-hover) hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </form>
    </FormProvider>
  );
}
