"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export interface SegmentedItem<Id extends string> {
  id: Id;
  label: ReactNode;
  /** Leading mark (step number, check, lock). */
  icon?: ReactNode;
  /** Still tappable, so the tap can explain why; announced as disabled. */
  locked?: boolean;
  /** Extra screen-reader text after the label, e.g. "(done)". */
  srHint?: string;
}

/**
 * Base segmented control: equal segments on a sunken track, the selected one
 * raised on the card surface. 48px on phones; `density="compact"` drops to
 * 40px from `lg` up.
 *
 * Semantics follow the post-consult step tabs it generalises: plain buttons,
 * `aria-current` on the selected one (default `"step"`), `aria-disabled` on a
 * locked one. Wrap it in a `<nav aria-label>` when it is navigation.
 */
export function Segmented<Id extends string>({
  items,
  value,
  onSelect,
  current = "step",
  density = "default",
  className,
  dataAttribute = "data-step",
}: {
  items: ReadonlyArray<SegmentedItem<Id>>;
  value: Id;
  onSelect: (id: Id) => void;
  current?: "step" | "page" | "true";
  density?: "default" | "compact";
  className?: string;
  /** Data attribute carrying each item's id (kept for existing QA hooks). */
  dataAttribute?: `data-${string}`;
}) {
  return (
    <ol
      data-slot="segmented"
      className={cn(
        "grid gap-1 rounded-(--m-radius-md) bg-(--surface-sunken) p-1 dark:bg-(--surface-raised)",
        className,
      )}
      style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
    >
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <li key={item.id} className="min-w-0">
            <button
              type="button"
              {...{ [dataAttribute]: item.id }}
              aria-current={selected ? current : undefined}
              aria-disabled={item.locked || undefined}
              onClick={() => onSelect(item.id)}
              className={cn(
                "flex min-h-(--m-target) w-full min-w-0 items-center justify-center gap-1.5 rounded-(--m-radius-sm) px-1.5 m-label-sm transition-[background-color,color,box-shadow] duration-(--m-dur-quick) ease-(--m-ease-move)",
                "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)",
                density === "compact" && "lg:min-h-(--d-control)",
                selected
                  ? "bg-(--surface-card) text-(--text-heading) shadow-(--m-elev-float) dark:bg-(--surface-card)"
                  : item.locked
                    ? "text-(--text-subtle)"
                    : "text-(--text-muted) m-press hover:text-(--text-heading)",
              )}
            >
              {item.icon}
              <span className="truncate">{item.label}</span>
              {item.srHint ? <span className="sr-only">{item.srHint}</span> : null}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
