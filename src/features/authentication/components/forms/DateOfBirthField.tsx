"use client";

import { useId, useState } from "react";
import { format, isValid, parse } from "date-fns";
import { AlertCircle } from "lucide-react";

import { cn } from "@/lib/utils";

/** The format `dateOfBirth` has always been stored in (was `${y}-${m}-${d}`). */
const DATE_FORMAT = "yyyy-MM-dd";

type Parts = [day: string, month: string, year: string];

function splitDate(value: string | undefined): Parts {
  if (!value) return ["", "", ""];
  const parsed = parse(value, DATE_FORMAT, new Date());
  if (!isValid(parsed)) return ["", "", ""];
  return [String(parsed.getDate()), String(parsed.getMonth() + 1), String(parsed.getFullYear())];
}

/** `yyyy-MM-dd` for a real, past date from 1900 on; otherwise null. */
function composeDate([day, month, year]: Parts): string | null {
  if (!day || !month || year.length !== 4) return null;
  const date = parse(`${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`, DATE_FORMAT, new Date());
  if (!isValid(date) || date > new Date() || Number(year) < 1900) return null;
  return format(date, DATE_FORMAT);
}

const BOXES = [
  { key: "day", label: "Day", maxLength: 2, autoComplete: "bday-day", width: "w-18" },
  { key: "month", label: "Month", maxLength: 2, autoComplete: "bday-month", width: "w-18" },
  { key: "year", label: "Year", maxLength: 4, autoComplete: "bday-year", width: "w-26" },
] as const;

/**
 * GOV.UK-style memorable date: three labelled numeric boxes (Day, Month,
 * Year) instead of the old 1910-to-today scroll-wheel sheet, which older
 * patients and anyone with a tremor found hard to use.
 *
 * Writes the same value the wheel picker wrote: a `yyyy-MM-dd` string, and
 * only once the three boxes make a real past date. While the boxes are partial
 * or impossible it writes "", so the schema's "Date of birth is required"
 * still guards the step. One message covers the whole group.
 */
export function DateOfBirthField({
  value,
  onChange,
  onBlur,
  disabled,
  error,
}: {
  value?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  disabled?: boolean;
  /** The form's own message for the field (e.g. "Date of birth is required"). */
  error?: string;
}) {
  const id = useId();
  const [parts, setParts] = useState<Parts>(() => splitDate(value));
  const [lastValue, setLastValue] = useState(value ?? "");

  // A value written from outside (going Back then Next restores the step's
  // saved profile) replaces the boxes.
  if ((value ?? "") !== lastValue) {
    setLastValue(value ?? "");
    if (value) setParts(splitDate(value));
  }

  const [day, month, year] = parts;
  const anyFilled = day !== "" || month !== "" || year !== "";
  const allFilled = day !== "" && month !== "" && year.length === 4;
  const impossible = allFilled && composeDate(parts) === null;

  // While someone is still typing, "required" is noise; it shows again once
  // the boxes are cleared, and "impossible" replaces it once all are filled.
  const message = impossible
    ? "Enter a real date of birth, for example 27 3 1958."
    : anyFilled && !allFilled
      ? undefined
      : error;

  const update = (index: 0 | 1 | 2, raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, BOXES[index].maxLength);
    const next = [...parts] as Parts;
    next[index] = digits;
    setParts(next);
    const composed = composeDate(next) ?? "";
    setLastValue(composed);
    onChange(composed);
  };

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  return (
    <fieldset
      data-slot="signup-dob"
      aria-describedby={message ? `${hintId} ${errorId}` : hintId}
      className="flex min-w-0 flex-col gap-2"
    >
      <legend className="mb-1 text-sm font-semibold text-(--text-heading)">Date of Birth</legend>
      <p id={hintId} className="-mt-1 text-sm text-(--text-muted)">
        For example, 27 3 1958
      </p>
      <div className="flex flex-wrap items-end gap-3">
        {BOXES.map((box, index) => (
          <div key={box.key} className="flex flex-col gap-1">
            <label htmlFor={`${id}-${box.key}`} className="text-sm font-medium text-(--text-body)">
              {box.label}
            </label>
            <input
              id={`${id}-${box.key}`}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete={box.autoComplete}
              maxLength={box.maxLength}
              value={parts[index]}
              disabled={disabled}
              onChange={(event) => update(index as 0 | 1 | 2, event.target.value)}
              onBlur={onBlur}
              aria-invalid={Boolean(message) || undefined}
              className={cn(
                "h-12 rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) px-3 text-center text-base font-semibold text-(--text-heading) tabular-nums transition-colors outline-none",
                "focus:border-(--action-primary) focus:ring-3 focus:ring-(--focus-ring)/30",
                "aria-invalid:border-(--danger-border) aria-invalid:focus:ring-(--danger-border)/20",
                "disabled:cursor-not-allowed disabled:border-(--disabled-border) disabled:bg-(--disabled-bg) disabled:text-(--disabled-fg)",
                box.width,
              )}
            />
          </div>
        ))}
      </div>
      {message ? (
        <p id={errorId} role="alert" className="flex items-start gap-1.5 text-sm font-medium text-(--danger-fg)">
          <AlertCircle aria-hidden className="mt-0.5 size-4 shrink-0" />
          {message}
        </p>
      ) : null}
    </fieldset>
  );
}
