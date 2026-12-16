"use client";

import { memo, type ReactNode } from "react";
import { ChevronDown, Quote } from "lucide-react";

import { cn } from "@/lib/utils";

export type SoapLetter = "S" | "O" | "A" | "P";

/**
 * One SOAP section of the post-consult workspace.
 *
 * The workspace reads top to bottom as the note every physician already
 * knows how to read: Subjective, Objective, Assessment, Plan. Each section
 * uses this shell, so the four look and behave the same: a letter, a title,
 * and, when folded, a one-line summary of what is inside. That summary is how
 * a doctor in the Deliver phase can still see the diagnosis and vitals while
 * the documents take the room.
 *
 * Folding is a disclosure, not navigation: the header is one button with
 * `aria-expanded`, and nothing interactive sits inside it.
 */
export const WorkspaceSection = memo(function WorkspaceSection({
  id,
  letter,
  title,
  summary,
  meta,
  open = true,
  onOpenChange,
  locked = false,
  children,
  className,
  bodyClassName,
  headerClassName,
}: {
  id: string;
  letter: SoapLetter;
  title: string;
  /** Shown in the header while folded, so the section still reports its content. */
  summary?: ReactNode;
  /** Right side of the header: a status or save state. Never interactive. */
  meta?: ReactNode;
  open?: boolean;
  /** Omit to make the section permanently open. */
  onOpenChange?: (open: boolean) => void;
  /** Not reachable yet (Plan before the Assessment is confirmed). */
  locked?: boolean;
  children?: ReactNode;
  className?: string;
  /** Override the body padding, e.g. `p-0` for a flush split layout. */
  bodyClassName?: string;
  /** e.g. hide the header on a phone while the body is a full-screen view. */
  headerClassName?: string;
}) {
  const collapsible = Boolean(onOpenChange) && !locked;
  const bodyId = `${id}-body`;
  const headingId = `${id}-heading`;

  const headerContent = (
    <>
      {/* SOAP letter as a quiet caption before the title ("S · Subjective"), not a tile. */}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-baseline sm:gap-3">
        <span
          id={headingId}
          className={cn(
            "flex shrink-0 items-baseline gap-1.5 m-label-lg lg:m-label-md",
            locked ? "text-(--text-muted)" : "text-(--text-heading)",
          )}
        >
          <span aria-hidden className="m-caption font-bold text-(--text-subtle) tabular-nums">
            {letter} ·
          </span>
          {title}
        </span>
        {summary && (!open || locked) ? (
          // One line that never wraps: chips and text sit side by side, and
          // whatever does not fit is clipped at the end, not pushed to a second line.
          <span className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap m-body-sm text-(--text-muted)">
            {typeof summary === "string" ? <span className="min-w-0 truncate">{summary}</span> : summary}
          </span>
        ) : null}
      </span>
      {meta ? <span className="flex shrink-0 items-center gap-2">{meta}</span> : null}
      {collapsible ? (
        <ChevronDown
          aria-hidden
          className={cn(
            "size-5 shrink-0 text-(--text-subtle) transition-transform duration-(--m-dur-quick) ease-(--m-ease-move) motion-reduce:transition-none lg:size-4",
            open && "rotate-180",
          )}
        />
      ) : null}
    </>
  );

  return (
    <section
      id={id}
      data-slot="workspace-section"
      data-letter={letter}
      data-open={open && !locked}
      aria-labelledby={headingId}
      className={cn(
        "min-w-0 scroll-mt-28 rounded-(--m-radius-lg) border bg-(--surface-card)",
        locked ? "border-dashed border-(--border-default)" : "border-(--border-subtle)",
        className,
      )}
    >
      {collapsible ? (
        <button
          type="button"
          aria-expanded={open}
          aria-controls={bodyId}
          onClick={() => onOpenChange?.(!open)}
          className={cn(
            "flex min-h-14 w-full items-center gap-3 rounded-(--m-radius-lg) px-4 py-3 text-left m-press hover:bg-(--surface-warm-soft)/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring) sm:px-5 lg:min-h-12 lg:py-2",
            headerClassName,
          )}
        >
          {headerContent}
        </button>
      ) : (
        <div className={cn("flex min-h-14 items-center gap-3 px-4 py-3 sm:px-5 lg:min-h-12 lg:py-2", headerClassName)}>{headerContent}</div>
      )}

      {open && !locked ? (
        <div id={bodyId} className={cn("border-t border-(--border-subtle) px-4 py-4 sm:px-5", bodyClassName)}>
          {children}
        </div>
      ) : null}
    </section>
  );
});

/**
 * A read-only "from the patient's intake" block inside a section, visibly
 * separate from what the physician writes beneath it.
 *
 * Base pass (2026-12-14): a quote, not a card. No border, an 8px corner, a
 * cream `--surface-quote` tint and a quote mark, so it reads as "what the patient said" and the
 * doctor's note field below reads as "what I write". `data-slot` kept.
 */
export const IntakeBlock = memo(function IntakeBlock({
  label = "From the patient's intake",
  children,
  className,
}: {
  label?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure
      data-slot="intake-block"
      className={cn("m-0 rounded-(--m-radius-sm) bg-(--surface-quote) px-3.5 py-3", className)}
    >
      <figcaption className="mb-2 flex items-center gap-1.5 m-caption text-(--text-muted)">
        <Quote className="size-3.5 shrink-0" aria-hidden />
        {label}
      </figcaption>
      {children}
    </figure>
  );
});
