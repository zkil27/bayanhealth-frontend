"use client";

import { useFormContext, Controller } from "react-hook-form";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { AnimatedFieldError } from "@/components/blocks/AnimatedFieldErrorWrapper";
import { Check, Circle, Mail } from "lucide-react";
import { PasswordInput } from "@/components/primitives/PasswordInputToggle";
import { cn } from "@/lib/utils";
import { PASSWORD_RULES } from "../../lib/passwordReset";

interface SignUpCredentialsProps {
  isSubmitting: boolean;
}

/** 48px, 16px text, 10px corners: the same field as sign-in and reset. */
const fieldClass = "h-12 rounded-(--radius-control-lg) text-base md:text-base";

export function SignUpCredentials({ isSubmitting }: SignUpCredentialsProps) {
  const { control, watch } = useFormContext();
  const password: string = watch("password") || "";

  return (
    <div className="flex flex-col gap-4 py-1">
      <Controller
        name="email"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-semibold text-(--text-heading)"
            >
              Email
            </FieldLabel>
            <div className="relative flex items-center">
              <Mail aria-hidden className="pointer-events-none absolute left-3.5 size-4 text-(--text-subtle)" />
              <Input
                {...field}
                id={field.name}
                type="email"
                inputMode="email"
                autoComplete="email"
                disabled={isSubmitting}
                aria-invalid={fieldState.invalid}
                value={field.value ?? ""}
                placeholder="name@example.com"
                className={cn(fieldClass, "pl-10")}
              />
            </div>
            {fieldState.invalid && (
              <AnimatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />

      <Controller
        name="password"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-semibold text-(--text-heading)"
            >
              Password
            </FieldLabel>
            <PasswordInput
              {...field}
              id={field.name}
              autoComplete="new-password"
              disabled={isSubmitting}
              aria-invalid={fieldState.invalid}
              aria-describedby="signup-password-rules"
              className={fieldClass}
              value={field.value ?? ""}
              placeholder="••••••••"
            />
            {/*
              The same checklist as Forgot Password, from the same rules the
              schema enforces. The old one-line hint left out the symbol rule.
            */}
            <ul
              id="signup-password-rules"
              aria-label="Password rules"
              className="grid gap-1 pt-0.5 text-sm sm:grid-cols-2"
            >
              {PASSWORD_RULES.map((rule) => {
                const met = rule.test(password);
                return (
                  <li
                    key={rule.id}
                    className={cn(
                      "flex items-center gap-2",
                      met ? "text-(--safe-fg)" : "text-(--text-muted)",
                    )}
                  >
                    {met ? (
                      <Check aria-hidden className="size-4 shrink-0" />
                    ) : (
                      <Circle aria-hidden className="size-3.5 shrink-0" />
                    )}
                    {rule.label}
                    <span className="sr-only">{met ? "(done)" : "(not yet)"}</span>
                  </li>
                );
              })}
            </ul>
            {fieldState.invalid && (
              <AnimatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />

      <Controller
        name="confirmPassword"
        control={control}
        render={({ field, fieldState }) => (
          <Field data-invalid={fieldState.invalid} className="gap-2">
            <FieldLabel
              htmlFor={field.name}
              className="text-sm font-semibold text-(--text-heading)"
            >
              Confirm Password
            </FieldLabel>
            <PasswordInput
              {...field}
              id={field.name}
              autoComplete="new-password"
              disabled={isSubmitting}
              aria-invalid={fieldState.invalid}
              value={field.value ?? ""}
              className={fieldClass}
              placeholder="••••••••"
            />
            {fieldState.invalid && (
              <AnimatedFieldError error={fieldState.error} />
            )}
          </Field>
        )}
      />
    </div>
  );
}
