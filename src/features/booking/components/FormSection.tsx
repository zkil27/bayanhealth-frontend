import { FieldSeparator } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

type FormSectionProps = {
  icon?: ReactNode;
  title: string;
  className?: string;
};

export function FormSection({ icon, title, className }: FormSectionProps) {
  return (
    <>
      <FieldSeparator>
        <div
          className={cn(
            "flex max-w-[85%] items-center gap-1.5 text-balance text-center font-bold text-primary [&>svg]:shrink-0",
            className,
          )}
        >
          {icon}
          {title}
        </div>
      </FieldSeparator>
    </>
  );
}
