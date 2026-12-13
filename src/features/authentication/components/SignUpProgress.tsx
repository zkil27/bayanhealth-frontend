import type { SignUpRole } from "@/features/authentication/signup-handoff";
import { cn } from "@/lib/utils";

const STEP_TONES = [
  "bg-(--teal-700)",
  "bg-(--folk-lagoon-accent)",
  "bg-(--folk-sun-accent)",
  "bg-(--folk-coral-accent)",
] as const;

export function SignupProgress({
  step,
  role,
}: {
  step: number;
  role: SignUpRole | null;
}) {
  return (
    <div className="flex w-full flex-col gap-2 text-xs">
      <div className="flex items-center justify-between font-medium">
        <span className="capitalize text-(--text-muted) font-semibold">
          {role ? `${role} Account` : "New Account"}
        </span>
        <span className="font-semibold text-(--text-heading) tabular-nums">
          Step {step} of 4
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5" aria-hidden="true">
        {STEP_TONES.map((tone, index) => {
          const filled = index < step;
          const isCurrent = index === step - 1;
          return (
            <span
              key={index}
              className={cn(
                "h-2 rounded-full transition-all duration-300 ease-(--ease-spring-calm) motion-reduce:transition-none",
                filled ? tone : "bg-(--ink-150)",
                isCurrent && "animate-choice-pop",
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
