"use client";

import { ReactNode } from "react";
import { LucideIcon } from "lucide-react";
import { FieldGroup, FieldSet } from "@/components/ui/field";
import { FormSection } from "../../../FormSection";

interface BaseServiceFormProps {
  icon: LucideIcon;
  title: string;
  description: string;
  styles: {
    border: string;
    bg: string;
    text: string;
  };
  children?: ReactNode;
}

export function BaseServiceForm({
  icon: Icon,
  title,
  description,
  styles,
  children,
}: BaseServiceFormProps) {
  return (
    <div className="flex flex-col gap-6">
      {/* Quiet section header (overhaul Phase 5): an icon badge and a navy
          title, replacing the solid teal slab with white text. */}
      <div className="flex items-center gap-3 border-b border-(--border-subtle) pb-4">
        <div className={`flex size-11 shrink-0 items-center justify-center rounded-(--radius-widget) ${styles.bg} ${styles.text}`}>
          <Icon className="size-6" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-[18px] font-bold text-(--text-heading)">{title}</h2>
          <p className="mt-0.5 text-[15px] text-(--text-muted)">
            {description}
          </p>
        </div>
      </div>

      <FieldSet>
        <FieldGroup>
          <FormSection
            icon={<Icon className="size-4" />}
            title={`${title} Details`}
          />
          {children}
        </FieldGroup>
      </FieldSet>
    </div>
  );
}
