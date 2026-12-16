"use client";

import { memo, useMemo, useState } from "react";
import { BookOpenCheck, Check, ChevronRight, FileText, ListChecks, RefreshCw, TriangleAlert } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { Spinner } from "@/components/ui/spinner";
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint";
import { cn } from "@/lib/utils";
import type {
  CdsAssessment,
  CdsCandidateEvaluation,
  CdsDiagnosisCandidatePreview,
} from "@/types/cds-contract";

import { routingOutcomeLabel } from "../../lib/cdsCopy";

/**
 * Diagnosis candidates beside their CPG preview.
 *
 * The CPG preview is clinical decision support — the thing that makes picking a
 * diagnosis here better than typing one. It used to render *below* a scrolling
 * candidate list, inside a card that was itself below the fold, so a physician
 * choosing a diagnosis saw the list, clicked, and never saw the guideline at
 * all. Support that has to be hunted for is not support.
 *
 * Three changes fix that:
 *
 * **The preview sits next to the list**, sticky, on any screen wide enough for
 * two columns. On a narrow screen it renders *above* the list instead, so the
 * thing that just appeared in response to a tap is the thing in view.
 *
 * **Choosing is separate from looking.** Clicking a candidate used to select it
 * outright — committing to a diagnosis was the same gesture as asking about one,
 * which is why the preview was unreadable in practice. A click now previews;
 * a distinct button in the preview commits.
 *
 * **There is one text box, not two.** This used to carry its own "Search
 * diagnosis names" field beside the Assessment card's actual diagnosis field —
 * two boxes doing overlapping jobs, and typing in the real one did nothing
 * until the physician noticed the other and used it instead. The list below now
 * filters live off what the physician types into the Assessment field itself
 * (debounced in the workspace); this component owns no text input of its own.
 */

export interface CandidatePickerProps {
  assessment: CdsAssessment;
  evaluation: CdsCandidateEvaluation | null;
  preview: CdsDiagnosisCandidatePreview | null;
  /** Which candidate's preview is showing (or loading). */
  focused: string | null;
  previewLoading: boolean;
  /** A live refinement of the list, triggered by typing in the Assessment field, is in flight. */
  searching: boolean;
  cursor?: string;
  busy: boolean;
  suppressed: boolean;
  onStart: () => void;
  onMore: () => void;
  onFocus: (diagnosisName: string) => void;
  onSelect: (diagnosisName: string) => void;
}

export const CandidatePicker = memo(function CandidatePicker(props: CandidatePickerProps) {
  /*
    On a phone the guideline opens as a bottom sheet over the list, with
    "Use …" under the thumb, instead of a panel pushed above the list. Closing
    the sheet only hides it; tapping a suggestion again reopens it.
  */
  const isPhone = useIsBreakpoint("max", 1024);
  const [dismissedFor, setDismissedFor] = useState<string | null>(null);
  const sheetOpen = isPhone && Boolean(props.focused) && dismissedFor !== props.focused;
  const focusCandidate = (name: string) => {
    setDismissedFor(null);
    props.onFocus(name);
  };

  const source = useMemo(() => {
    const value = props.preview?.sourceReference;
    if (!value || typeof value !== "object") return null;
    const item = value as Record<string, unknown>;
    if (typeof item.title !== "string" || typeof item.publisher !== "string")
      return null;
    return {
      title: item.title,
      publisher: item.publisher,
      date:
        typeof item.year === "number"
          ? String(item.year)
          : typeof item.effectiveDate === "string"
            ? item.effectiveDate
            : "Current reviewed edition",
      reviewStatus:
        item.reviewStatus === "reviewed" ? "Reviewed" : "Unavailable",
    };
  }, [props.preview]);

  return (
    <section
      data-slot="candidate-picker"
      aria-labelledby="candidate-heading"
      className="flex flex-col gap-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <h3
            id="candidate-heading"
            className="m-label-md text-(--text-heading) lg:m-label-sm"
          >
            Diagnosis suggestions <span className="font-normal text-(--text-muted)">(optional)</span>
          </h3>
          <p className="text-sm text-(--text-muted)">
            From the patient&apos;s intake, only when you ask. Pick one to read its guideline, then choose to use it.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          shape="pill"
          className="border-(--border-default) max-lg:h-12"
          disabled={props.busy || Boolean(props.assessment.confirmed)}
          onClick={props.onStart}
        >
          {props.evaluation ? (
            <>
              <RefreshCw className="size-4" /> Start fresh
            </>
          ) : (
            <>
              <ListChecks className="size-4" /> Suggest diagnoses (AI)
            </>
          )}
        </Button>
      </div>

      {props.evaluation?.routing &&
      props.evaluation.routing.outcome !== "ROUTINE" ? (
        <div
          role="alert"
          className="rounded-(--m-radius-md) border border-(--danger-border) bg-(--danger-bg) p-3 text-sm text-(--text-body)"
        >
          <strong className="text-(--danger-fg)">
            {routingOutcomeLabel(props.evaluation.routing.outcome)}
          </strong>
          {props.evaluation.routing.safetyMessage
            ? ` · ${props.evaluation.routing.safetyMessage}`
            : ""}
          {props.evaluation.routing.matchedRuleIds.length ? (
            // Rule IDs mean nothing clinically; they are kept, quietly, so a
            // doctor can quote them to support (pilot feedback 2026-11).
            <p className="mt-1 text-xs text-(--text-muted)">
              Reference for support:{" "}
              <span className="font-mono">{props.evaluation.routing.matchedRuleIds.join(", ")}</span>
            </p>
          ) : null}
        </div>
      ) : null}

      {!props.evaluation ? (
        <p className="rounded-(--m-radius-md) bg-(--surface-warm-soft) p-3 text-sm text-(--text-muted)">
          No suggestions loaded. Type your diagnosis above, or press{" "}
          <span className="font-medium text-(--text-heading)">Suggest diagnoses (AI)</span>.
        </p>
      ) : props.suppressed ? (
        <p className="rounded-(--m-radius-md) bg-(--surface-warm-soft) p-3 text-sm font-medium text-(--text-body)">
          Diagnosis suggestions and guideline summaries are hidden while a safety
          finding is active. Review the finding first.
        </p>
      ) : (
        <div className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
          <p
            data-slot="candidate-double-check"
            className="flex items-center gap-1.5 text-xs font-semibold text-(--ai-fg) lg:col-span-2"
          >
            <TriangleAlert className="size-3.5 shrink-0" aria-hidden="true" />
            AI suggestions. Double-check before you confirm a diagnosis.
          </p>
          {/*
            The list is second in source order and second on a wide screen, but
            drops below the preview on one column — with a single column the
            preview is what the physician just asked for, so it belongs above the
            scrolling box rather than past it.
          */}
          <div className="order-2 flex min-w-0 flex-col gap-2 lg:order-1">
            {/*
              No search box here — this list filters off what the physician
              already typed into the Assessment field above. A quiet inline
              indicator, not a spinner over the list, so the existing rows stay
              readable while a refinement is in flight.
            */}
            {props.searching ? (
              <p className="flex items-center gap-1.5 text-xs text-(--text-subtle)">
                <Spinner className="size-3" /> Updating suggestions…
              </p>
            ) : null}

            <ul
              aria-label="Diagnosis candidates"
              className="flex min-w-0 flex-col divide-y divide-(--border-subtle) overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card) lg:max-h-72 lg:overflow-y-auto"
            >
              {props.evaluation.candidates.map((candidate) => {
                const active = candidate.diagnosisName === props.focused;
                return (
                  <li key={candidate.diagnosisName}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => focusCandidate(candidate.diagnosisName)}
                      className={cn(
                        "flex min-h-(--m-row) w-full items-center gap-3 px-4 py-2 text-left m-body-md m-press transition-colors lg:min-h-(--d-row) lg:px-3 lg:m-body-sm",
                        active
                          ? "bg-(--surface-accent-soft) font-medium text-(--text-heading)"
                          : "text-(--text-body) hover:bg-(--surface-warm-soft)",
                        "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)",
                      )}
                    >
                      <span className="min-w-0 flex-1 truncate">
                        {candidate.diagnosisName}
                      </span>
                      {!(active && props.previewLoading) ? (
                        <ChevronRight className="size-5 shrink-0 text-(--text-subtle) lg:size-4" aria-hidden />
                      ) : null}
                      {active && props.previewLoading ? (
                        <Spinner className="size-4 shrink-0" />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>

            {props.cursor ? (
              <Button
                type="button"
                variant="outline"
                shape="pill"
                className="self-start border-(--border-default) max-lg:h-12"
                onClick={props.onMore}
                disabled={props.busy}
              >
                Load more names
              </Button>
            ) : null}
          </div>

          {/*
            Sticky so the guideline stays put while the physician scans the list
            next to it — the panel is the reference, the list is the thing being
            scanned past it.
          */}
          <aside
            data-slot="cpg-preview"
            aria-live="polite"
            className="order-1 min-w-0 self-start rounded-(--m-radius-md) border border-(--ai-border) bg-(--ai-bg) p-3 max-lg:hidden lg:sticky lg:top-4 lg:order-2"
          >
            {props.previewLoading && !props.preview ? (
              <p className="flex items-center gap-2 text-sm text-(--ai-fg)">
                <Spinner className="size-4" /> Loading guideline summary…
              </p>
            ) : props.preview ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <BookOpenCheck className="size-4 shrink-0 text-(--ai-fg)" />
                  <h4 className="min-w-0 flex-1 m-label-md text-(--text-heading)">
                    {props.preview.diagnosisName}
                  </h4>
                  <span className="flex items-center gap-1 rounded-full bg-(--ai-bg-strong) px-2 py-0.5 text-xs font-bold text-(--ai-fg)">
                    <FileText className="size-3" /> Guideline preview
                  </span>
                </div>
                <p className="mt-1 text-xs font-medium text-(--danger-fg)">
                  {props.preview.instruction}
                </p>

                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <h5 className="m-caption text-(--text-muted)">
                      Support facts
                    </h5>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-(--text-body)">
                      {props.preview.patientFacts.slice(0, 3).map((fact) => (
                        <li key={`${fact.label}-${fact.value}`}>
                          {fact.label}: {fact.value}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h5 className="m-caption text-(--text-muted)">
                      Confirmation questions
                    </h5>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm text-(--text-body)">
                      {props.preview.confirmationQuestions
                        .slice(0, 3)
                        .map((question) => (
                          <li key={question.questionId}>{question.question}</li>
                        ))}
                    </ul>
                  </div>
                </div>

                <p className="mt-3 text-xs text-(--text-muted)">
                  {source
                    ? `Approved source: ${source.title} · ${source.publisher} · ${source.date} · ${source.reviewStatus}`
                    : "Approved source metadata unavailable."}
                </p>

                {/*
                  Committing to the diagnosis is here, in the panel that
                  justifies it, rather than back in the list — the physician
                  decides after reading, which is the whole point of separating
                  the two gestures.
                */}
                <Button
                  type="button"
                  variant="primary"
                  shape="pill"
                  className="mt-3 w-full max-lg:h-12 sm:w-auto"
                  disabled={props.busy}
                  onClick={() => props.onSelect(props.preview!.diagnosisName)}
                >
                  <Check className="size-4" /> Use {props.preview.diagnosisName}
                </Button>
              </>
            ) : (
              <p className="text-sm text-(--text-muted)">
                Select a suggestion to read its guideline summary, supporting
                facts from this patient&apos;s intake, and the questions worth
                confirming before you commit.
              </p>
            )}
          </aside>
        </div>
      )}

      {isPhone ? (
        <ResponsiveSheet
          open={sheetOpen}
          onOpenChange={(open) => {
            if (!open) setDismissedFor(props.focused);
          }}
          icon={BookOpenCheck}
          title={props.preview?.diagnosisName ?? props.focused ?? "Guideline"}
          description="Guideline summary reviewed by BayanHealth. Read it, then choose."
          footer={
            props.preview ? (
              <>
                <Button
                  type="button"
                  variant="primary"
                  shape="pill"
                  disabled={props.busy}
                  onClick={() => props.onSelect(props.preview!.diagnosisName)}
                >
                  <Check className="size-4" /> Use {props.preview.diagnosisName}
                </Button>
                <Button type="button" variant="ghost" shape="pill" onClick={() => setDismissedFor(props.focused)}>
                  Back to suggestions
                </Button>
              </>
            ) : undefined
          }
        >
          {props.previewLoading && !props.preview ? (
            <p className="flex items-center gap-2 text-sm text-(--ai-fg)">
              <Spinner className="size-4" /> Loading guideline summary…
            </p>
          ) : props.preview ? (
            <div className="flex flex-col gap-3 text-sm">
              <p className="font-medium text-(--danger-fg)">{props.preview.instruction}</p>
              <div>
                <h5 className="m-caption text-(--text-muted)">Support facts</h5>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-(--text-body)">
                  {props.preview.patientFacts.slice(0, 3).map((fact) => (
                    <li key={`${fact.label}-${fact.value}`}>
                      {fact.label}: {fact.value}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h5 className="m-caption text-(--text-muted)">Confirmation questions</h5>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-(--text-body)">
                  {props.preview.confirmationQuestions.slice(0, 3).map((question) => (
                    <li key={question.questionId}>{question.question}</li>
                  ))}
                </ul>
              </div>
              <p className="text-xs text-(--text-muted)">
                {source
                  ? `Approved source: ${source.title} · ${source.publisher} · ${source.date} · ${source.reviewStatus}`
                  : "Approved source metadata unavailable."}
              </p>
            </div>
          ) : null}
        </ResponsiveSheet>
      ) : null}
    </section>
  );
});
