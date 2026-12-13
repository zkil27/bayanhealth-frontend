"use client";

import { useEffect, useRef, useState } from "react";
import { FormProvider } from "react-hook-form";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";

import { createConfirmationPath } from "@/features/authentication/signup-handoff";
import { brandButtonClass } from "@/features/patient/components/redesign/primitives";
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
    "Profile details are saved locally on your device.",
    "Account creation submits only your email, password, and selected role.",
  ][step - 1] ?? "";

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={(event) => event.preventDefault()}
        className="flex w-full flex-1 flex-col justify-between"
      >
        {/* Step Progress & Header */}
        <div className="shrink-0 flex flex-col gap-1.5 pt-0.5 pb-1">
          <SignupProgress step={step} role={role} />

          <div className="text-center pt-1 pb-0.5">
            <h2 className="m-heading-md text-(--text-heading)">
              {stepTitle}
            </h2>
            {stepDescription && (
              <p className="mt-1 m-body-sm text-(--text-muted)">
                {stepDescription}
              </p>
            )}
          </div>

          {submissionError && (
            <p role="alert" className="rounded-(--m-radius-md) border border-(--danger-border)/40 bg-(--danger-bg) px-3 py-2 m-body-sm text-(--danger-fg)">
              {submissionError}
            </p>
          )}
        </div>

        {/* Content grows with the step; the page scrolls instead of clipping it. */}
        <div className="flex flex-1 flex-col justify-center px-0.5 py-2">
          <AnimatedSwitcher direction={direction} key={step}>
            <div className="w-full my-auto">{renderStep()}</div>
          </AnimatedSwitcher>
        </div>

        {/* Ergonomic Thumb Zone Action Bar & Sign-In Link */}
        {/* Base button dock: sticky to the bottom of the screen while the step scrolls. */}
        <div className="sticky bottom-0 z-10 -mx-5 mt-auto shrink-0 bg-(--surface-card) px-5 pt-3 pb-[calc(0.25rem+env(safe-area-inset-bottom,0px))] shadow-(--m-elev-above) sm:static sm:mx-0 sm:px-0 sm:pb-0 sm:shadow-none sm:border-t sm:border-(--border-subtle) dark:border-t dark:border-(--border-subtle)">
          <div
            className={cn(
              "flex items-center gap-3 w-full",
              isFirstStep ? "justify-center" : "justify-between",
            )}
          >
            {!isFirstStep && (
              <button
                type="button"
                onClick={handleBack}
                disabled={isSubmitting}
                className={brandButtonClass({
                  variant: "ghost",
                  size: "sm",
                  className:
                    "h-(--m-target-lg) px-5 text-base font-semibold select-none active:scale-[0.98] border border-(--border-subtle)",
                })}
              >
                <ArrowLeft className="mr-1.5 size-4" />
                Back
              </button>
            )}

            <button
              type="button"
              onClick={handleContinue}
              disabled={isSubmitting || (step === 1 ? !role : !isValid)}
              className={brandButtonClass({
                size: "sm",
                className: cn(
                  "h-(--m-target-lg) text-base font-bold select-none active:scale-[0.98] shadow-sm",
                  isFirstStep ? "w-full" : "flex-1 sm:flex-initial px-8",
                ),
              })}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Submitting…
                </>
              ) : isLastStep ? (
                <>
                  <Check className="mr-2 size-4" />
                  Complete
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="ml-2 size-4" />
                </>
              )}
            </button>
          </div>

          <div className="mt-2 pt-0.5 text-center">
            <p className="text-xs text-(--text-muted)">
              Already have an account?{" "}
              <Link
                href="signIn"
                className="font-semibold text-(--text-heading) hover:text-(--text-link-hover) hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </form>
    </FormProvider>
  );
}
