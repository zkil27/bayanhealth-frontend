import { cn } from "@/lib/utils";

interface NumberTickerProps {
  value: number;
  prefix?: React.ReactNode;
  className?: string;
}

// A count that changes in real time, e.g. the doctor's pending-intake total.
//
// Overhaul 2026-11-28 (DESIGN.md "The Static Numbers Rule"): the value updates
// in place with tabular figures. It used to roll each digit through a
// 0–9 column on an overshooting cubic-bezier(0.34, 1.56, 0.64, 1), which
// bounced past the target and drew the eye on every queue change. The
// monospace face is gone too; Inter's tabular figures keep columns aligned.
export function NumberTicker({ value, prefix, className }: NumberTickerProps) {
  return (
    <span
      className={cn(
        "inline-flex items-baseline tabular-nums tracking-normal text-current",
        className
      )}
    >
      {prefix ? (
        <span className="mr-0.5 select-none font-bold opacity-85">{prefix}</span>
      ) : null}
      {/* Grouped thousands, so a peso total reads "48,200". */}
      {value.toLocaleString("en-US")}
    </span>
  );
}
