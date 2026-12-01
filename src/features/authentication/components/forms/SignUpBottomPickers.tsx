"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Search, Smile, Stethoscope } from "lucide-react";
import { CustomBottomModal } from "@/components/ui/custom-bottom-modal";
import { cn } from "@/lib/utils";
import { specializations } from "./SignUpProfile";

// ==========================================
// 1. PRONOUN BOTTOM PICKER
// ==========================================

const PRONOUN_OPTIONS = [
  {
    value: "he/him",
    label: "He / Him",
    description: "e.g., He is attending his medical consultation",
  },
  {
    value: "she/her",
    label: "She / Her",
    description: "e.g., She is attending her medical consultation",
  },
  {
    value: "they/them",
    label: "They / Them",
    description: "e.g., They are attending their medical consultation",
  },
  {
    value: "prefer-not-to-say",
    label: "Prefer not to say",
    description: "Do not specify a pronoun on the patient profile",
  },
];

interface PronounPickerProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function PronounBottomPicker({
  value,
  onChange,
  disabled,
}: PronounPickerProps) {
  const [open, setOpen] = useState(false);

  const selectedOption = PRONOUN_OPTIONS.find((opt) => opt.value === value);

  const handleSelect = (val: string) => {
    onChange(val);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) px-3 text-left transition-colors cursor-pointer select-none",
          "focus-visible:border-(--action-primary) focus-visible:ring-3 focus-visible:ring-(--focus-ring)/30 outline-none",
          disabled && "cursor-not-allowed border-(--disabled-border) bg-(--disabled-bg) text-(--disabled-fg)",
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Smile className="size-4 shrink-0 text-muted-foreground" />
          <span
            className={cn(
              "text-base font-medium truncate",
              !selectedOption && "text-muted-foreground",
            )}
          >
            {selectedOption ? selectedOption.label : "Select pronoun"}
          </span>
        </div>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground ml-1" />
      </button>

      <CustomBottomModal
        open={open}
        onOpenChange={setOpen}
        title="Select Pronoun"
        description="Choose how you'd like your doctor to address you"
      >
        <div className="space-y-2">
          {PRONOUN_OPTIONS.map((opt) => {
            const isSelected = value === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleSelect(opt.value)}
                className={cn(
                  "flex w-full items-center justify-between rounded-lg p-4 text-left transition-all duration-200 cursor-pointer",
                  isSelected
                    ? "bg-(--teal-100) ring-1 ring-(--action-primary)"
                    : "hover:bg-(--action-secondary-hover-surface)",
                )}
              >
                <div className="flex flex-1 flex-col">
                  <span
                    className={cn(
                      "font-medium",
                      isSelected ? "text-(--teal-800)" : "text-foreground",
                    )}
                  >
                    {opt.label}
                  </span>
                  {opt.description && (
                    <span className="text-xs text-(--text-muted) mt-0.5">
                      {opt.description}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </CustomBottomModal>
    </>
  );
}

// ==========================================
// 2. DOCTOR SPECIALIZATION BOTTOM PICKER
// ==========================================

interface SpecializationPickerProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  hasError?: boolean;
}

export function SpecializationBottomPicker({
  value,
  onChange,
  disabled,
  hasError,
}: SpecializationPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const filteredSpecializations = useMemo(() => {
    if (!search.trim()) return specializations;
    const q = search.toLowerCase();
    return specializations.filter((s) => s.toLowerCase().includes(q));
  }, [search]);

  const handleSelect = (spec: string) => {
    onChange(spec);
    setOpen(false);
    setSearch("");
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setOpen(true)}
        className={cn(
          "flex h-12 w-full items-center justify-between rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) px-3 text-left transition-colors cursor-pointer select-none",
          "focus-visible:border-(--action-primary) focus-visible:ring-3 focus-visible:ring-(--focus-ring)/30 outline-none",
          hasError && "border-destructive focus-visible:ring-destructive/30",
          disabled && "cursor-not-allowed border-(--disabled-border) bg-(--disabled-bg) text-(--disabled-fg)",
        )}
      >
        <div className="flex items-center gap-2 min-w-0">
          <Stethoscope className="size-4 shrink-0 text-muted-foreground" />
          <span
            className={cn(
              "text-base font-medium truncate",
              !value && "text-muted-foreground",
            )}
          >
            {value || "Specialization"}
          </span>
        </div>
        <ChevronDown className="size-3.5 shrink-0 text-muted-foreground ml-1" />
      </button>

      <CustomBottomModal
        open={open}
        onOpenChange={setOpen}
        title="Select Specialization"
        description="Select your primary clinical field of practice"
      >
        <div className="flex flex-col gap-2.5">
          {/* Thumb-friendly search input */}
          <div className="relative flex items-center shrink-0">
            <Search className="pointer-events-none absolute left-3.5 size-4 text-(--text-muted)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search specialization..."
              className="h-12 w-full rounded-(--radius-control-lg) border border-(--border-default) bg-(--surface-card) pl-10 pr-4 text-[16px] text-foreground outline-none focus:border-(--action-primary) focus:ring-1 focus:ring-(--action-primary)"
            />
          </div>

          {/* Scrollable list with 44px+ touch targets */}
          <div className="flex flex-col gap-1.5 max-h-72 overflow-y-auto pr-1">
            {filteredSpecializations.length === 0 ? (
              <p className="py-8 text-center text-sm text-(--text-muted)">
                No specializations matching &ldquo;{search}&rdquo;
              </p>
            ) : (
              filteredSpecializations.map((spec) => {
                const isSelected = value === spec;
                return (
                  <button
                    key={spec}
                    type="button"
                    onClick={() => handleSelect(spec)}
                    className={cn(
                      "flex min-h-[44px] w-full items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer select-none",
                      isSelected
                        ? "bg-(--teal-100) ring-1 ring-(--action-primary) text-(--teal-800) font-semibold"
                        : "text-foreground hover:bg-(--action-secondary-hover-surface)",
                    )}
                  >
                    <span className="truncate">{spec}</span>
                    {isSelected && <Check className="size-4 text-(--teal-800) shrink-0 ml-2" />}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </CustomBottomModal>
    </>
  );
}
