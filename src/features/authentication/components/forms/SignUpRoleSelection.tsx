"use client";

import { Check, HeartPulse, Stethoscope } from "lucide-react";
import { useFormContext } from "react-hook-form";
import { useSignUpRole, useSignUpStore } from "../../stores/useSignUpStore";
import { cn } from "@/lib/utils";

export function SignUpRoleSelection() {
  const currentRole = useSignUpRole();
  const setRole = useSignUpStore((s) => s.setRole);
  const { setValue } = useFormContext();

  const roles = [
    {
      id: "patient",
      title: "Patient",
      description: "Book appointments and consult doctors.",
      icon: HeartPulse,
    },
    {
      id: "doctor",
      title: "Doctor",
      description: "Manage clinic, consultations and patients.",
      icon: Stethoscope,
    },
  ] as const;

  const handleSelectRole = (roleId: "patient" | "doctor") => {
    setRole(roleId);
    setValue("role", roleId, { shouldValidate: true });
  };

  return (
    <div className="w-full py-1">
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {roles.map((role) => {
          const Icon = role.icon;
          const isSelected = currentRole === role.id;
          return (
            <button
              key={role.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => handleSelectRole(role.id)}
              className={cn(
                // Selected = 1px Action Teal border + ring + check icon, not
                // just a fill change (DESIGN.md "Chips / State").
                "group relative flex min-h-36 cursor-pointer flex-col items-center justify-start rounded-(--radius-control-lg) border p-4 text-center transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) sm:p-5",
                isSelected
                  ? "border-(--action-primary) bg-(--surface-accent-soft) ring-1 ring-(--action-primary)"
                  : "border-(--border-default) bg-(--surface-card) hover:border-(--border-strong) hover:bg-muted",
              )}
            >
              {isSelected && (
                <Check
                  aria-hidden
                  className="absolute top-2.5 right-2.5 size-4.5 text-(--action-primary)"
                />
              )}
              <div
                className={cn(
                  "mb-2 flex size-11 items-center justify-center rounded-full transition-colors",
                  isSelected
                    ? "bg-(--action-primary) text-(--action-primary-text)"
                    : "bg-(--surface-accent-soft) text-(--status-available-fg)",
                )}
              >
                <Icon aria-hidden className="size-5" />
              </div>
              <span className="text-base font-semibold text-(--text-heading)">
                {role.title}
              </span>
              <span className="mt-1 text-sm leading-snug text-(--text-muted)">
                {role.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
