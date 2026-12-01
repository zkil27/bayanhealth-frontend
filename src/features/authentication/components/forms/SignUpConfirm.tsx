"use client";

import { Controller, useFormContext } from "react-hook-form";

import { AnimatedFieldError } from "@/components/blocks/AnimatedFieldErrorWrapper";
import { SignUpTermsAndConditions } from "@/components/blocks/legal/SignUpTermsAndCondition";
import { Field } from "@/components/ui/field";
import type { SignUpRole } from "@/features/authentication/signup-handoff";
import { useFormData } from "../../stores/useSignUpStore";

interface SignUpConfirmProps {
  role: SignUpRole;
  isSubmitting: boolean;
}

export function SignUpConfirm({ role, isSubmitting }: SignUpConfirmProps) {
  const { control } = useFormContext();
  const userData = useFormData();

  return (
    <div className="flex flex-col gap-3.5 sm:gap-4 py-1">
      <Controller
        control={control}
        name="acceptedTerms"
        render={({ field, fieldState }) => (
          <Field className="gap-1.5">
            <SignUpTermsAndConditions {...field} role={role} disabled={isSubmitting} />
            {fieldState.invalid && <AnimatedFieldError error={fieldState.error} />}
          </Field>
        )}
      />

      {/* Summary as ruled rows inside the auth card, not a second boxed card. */}
      <section
        aria-labelledby="signup-summary-heading"
        className="flex flex-col border-t border-(--border-subtle) pt-3 text-sm"
      >
        <div className="flex items-center justify-between gap-3 pb-2">
          <h3 id="signup-summary-heading" className="font-semibold text-(--text-heading)">
            Registration Summary
          </h3>
          <span className="rounded-full bg-(--surface-accent-soft) px-2.5 py-0.5 text-xs font-semibold text-(--status-available-fg) capitalize">
            {role}
          </span>
        </div>

        <dl className="divide-y divide-(--border-subtle) border-y border-(--border-subtle)">
          <div className="flex items-center justify-between gap-3 py-2.5">
            <dt className="text-(--text-muted)">Email</dt>
            <dd className="min-w-0 font-medium [overflow-wrap:anywhere] text-(--text-heading)">
              {userData.credentials.email || "Not provided"}
            </dd>
          </div>
        </dl>

        {/* Was "...Profile details remain saved locally.", which is not true:
            the store discards them on sign-up. */}
        <p className="pt-2.5 leading-relaxed text-(--text-muted)">
          Account creation submits your email, password, and selected role.
        </p>

        {role === "doctor" && (
          <p className="mt-2 rounded-(--radius-widget) bg-(--surface-brand-soft) px-3 py-2 text-(--text-body)">
            Doctor verification materials will be submitted via KYC after sign-in.
          </p>
        )}
      </section>
    </div>
  );
}
