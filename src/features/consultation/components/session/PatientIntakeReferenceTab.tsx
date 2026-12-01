"use client";

import { useCallback, type ComponentType, type ReactNode } from "react";
import {
  Activity,
  Baby,
  CheckCircle2,
  FileQuestion,
  ListChecks,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  TriangleAlert,
  User,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { AsyncView } from "@/components/async-view";
import { useAuthStore } from "@/stores/useAuthStore";
import {
  ageFromDateOfBirth,
  fetchBookingIntake,
  SEX_LABELS,
  usableAllergyLabel,
  type BookingIntakeForm,
  type IntakeReproductiveHealth,
  type IntakeSafetyScreen,
  type IntakeStructuredMedicalHistory,
  type IntakeSymptomReview,
  type IntakeVitals,
} from "@/features/doctor/lib/api/bookingIntake";
import { classifyVital, formatBloodPressure, formatVital } from "@/features/booking/lib/vitalStatus";
import {
  CYCLE_PATTERN_LABELS,
  PREGNANCY_POSSIBILITY_LABELS,
  SYMPTOM_REVIEW_FIELDS,
  knownConditionLabels,
} from "@/features/consultation/lib/intakeDisplay";

/**
 * Doctor-facing "Patient Intake Reference" tab for the live consultation room.
 *
 * Reads the same `GET /v1/bookings/{bookingId}/intake` the pre-consult queue
 * (`ReadyIntakeContent`) and the post-consult workspace (`PatientDetails`)
 * already read. The room gets its own layout (one flat column of sections
 * divided by 1px rules, sized for a narrow drawer: the companion is already
 * the card, so nothing inside it is another card) rather than reusing
 * `PatientDetails` directly, but every value below is real: nothing here
 * invents a name, a complaint, or an allergy the patient did not submit, and
 * an unanswered red-flag question is never drawn as a negative answer.
 */
export function PatientIntakeReferenceTab({ bookingId }: { bookingId: string }) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const fetcher = useCallback(
    () => fetchBookingIntake(idToken ?? "", bookingId),
    [idToken, bookingId],
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col p-3 text-sm sm:p-3.5" data-slot="room-patient-intake">
      <AsyncView<BookingIntakeForm | null>
        fetcher={fetcher}
        deps={[idToken, bookingId]}
        empty={<NoIntakePanel />}
        className="flex min-h-0 flex-1 flex-col"
      >
        {(form) =>
          form ? (
            <div className="flex min-h-0 flex-1 flex-col gap-3">
              <RedFlagCard screen={form.sections?.details?.safetyScreen} />
              <div className="flex flex-col divide-y divide-(--border-subtle)">
                <ChiefComplaintCard form={form} />
                <SymptomReviewCard review={form.sections?.details?.symptomReview} />

                {/* Allergies and known conditions side by side: both are one line. */}
                <div className="grid grid-cols-2 gap-3 py-3">
                  <AllergyCard allergies={form.sections?.details?.allergies} />
                  <MedicalHistoryCard history={form.sections?.details?.structuredMedicalHistory} />
                </div>

                {form.sections?.details?.reproductiveHealth ? (
                  <ReproductiveHealthCard health={form.sections?.details?.reproductiveHealth} />
                ) : null}

                <VitalsCard vitals={form.sections?.details?.vitals} />
                <BaselineCard form={form} />
              </div>
            </div>
          ) : (
            <NoIntakePanel />
          )
        }
      </AsyncView>
    </div>
  );
}

/** A section label: icon and words, 12px, sentence case. */
function SectionLabel({
  icon: Icon,
  children,
  className,
}: {
  icon: ComponentType<{ className?: string; "aria-hidden"?: boolean }>;
  children: ReactNode;
  className?: string;
}) {
  return (
    <p className={cn("mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-(--text-muted)", className)}>
      <Icon className="size-3.5 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/**
 * Compact Red-flag screening horizontal banner.
 */
function RedFlagCard({ screen }: { screen?: IntakeSafetyScreen }) {
  const chestPain = screen?.chestPain;
  const dyspnea = screen?.dyspnea;
  const feverDays = screen?.feverDays;

  const anyAnswered =
    typeof chestPain === "boolean" || typeof dyspnea === "boolean" || typeof feverDays === "number";
  const anyPositive = chestPain === true || dyspnea === true || (typeof feverDays === "number" && feverDays > 0);
  const anyUnasked =
    typeof chestPain !== "boolean" || typeof dyspnea !== "boolean" || typeof feverDays !== "number";

  const tone = !anyAnswered
    ? "attention"
    : anyPositive
      ? "danger"
      : anyUnasked
        ? "attention"
        : "safe";

  const toneClasses = {
    safe: "bg-(--safe-bg) border-(--safe-fg)/25 text-(--safe-fg)",
    danger: "bg-(--danger-bg) border-(--danger-border)/40 text-(--danger-fg)",
    attention: "bg-(--attention-bg) border-(--attention-border)/40 text-(--attention-fg)",
  }[tone];

  const headline = !anyAnswered
    ? "Red-flag screening not answered"
    : anyPositive
      ? "Red flag reported"
      : anyUnasked
        ? "Screening incomplete"
        : "No red flags reported";

  const Icon = tone === "safe" ? ShieldCheck : tone === "danger" ? ShieldAlert : TriangleAlert;

  /** A positive answer reads as danger text on the card; a negative stays quiet. */
  const answerClass = (positive: boolean) =>
    cn(
      "rounded-md border px-2 py-0.5 text-xs",
      positive
        ? "border-(--danger-border)/50 bg-(--surface-card) font-bold text-(--danger-fg)"
        : "border-(--border-subtle) bg-(--surface-card) font-medium text-(--text-body)",
    );

  return (
    <div
      className={cn("flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2", toneClasses)}
      data-slot="room-intake-red-flags"
    >
      <div className="flex items-center gap-2 text-sm font-bold">
        <Icon className="size-4 shrink-0" aria-hidden />
        <span>{headline}</span>
      </div>
      {anyAnswered ? (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={answerClass(chestPain === true)}>
            Chest pain: <strong className="font-semibold">{chestPain === undefined ? "—" : chestPain ? "Yes" : "No"}</strong>
          </span>
          <span className={answerClass(dyspnea === true)}>
            Shortness of breath: <strong className="font-semibold">{dyspnea === undefined ? "—" : dyspnea ? "Yes" : "No"}</strong>
          </span>
          <span className={answerClass(typeof feverDays === "number" && feverDays > 0)}>
            {typeof feverDays === "number"
              ? feverDays === 0
                ? "No fever"
                : `Fever ${feverDays}d`
              : "Fever: —"}
          </span>
        </div>
      ) : null}
    </div>
  );
}

function ChiefComplaintCard({ form }: { form: BookingIntakeForm }) {
  const purpose = form.sections?.purpose;
  const chiefComplaint = purpose?.chiefComplaint?.trim();
  const tags = purpose?.complaintTags ?? [];

  return (
    <section className="pb-3" data-slot="room-intake-chief-complaint">
      <SectionLabel icon={MessageSquare}>Reported chief concern</SectionLabel>
      <p className="text-[15px] leading-snug font-semibold text-(--text-heading)">
        {chiefComplaint ? `“${chiefComplaint}”` : <NotAnswered />}
      </p>
      {tags.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1">
          {tags.map((tag) => (
            <span
              key={tag}
              className="rounded-full border border-(--border-subtle) bg-(--surface-card) px-2 py-0.5 text-xs font-medium text-(--text-muted)"
            >
              {tag.replaceAll("_", " ")}
            </span>
          ))}
        </div>
      ) : null}
    </section>
  );
}

function SymptomReviewCard({ review }: { review?: IntakeSymptomReview }) {
  if (!review) return null;
  const rows = SYMPTOM_REVIEW_FIELDS.filter(({ key }) => review[key]);
  if (rows.length === 0 && typeof review.painSeverity !== "number") return null;

  return (
    <section className="py-3" data-slot="room-intake-symptom-review">
      <div className="flex items-center justify-between gap-2">
        <SectionLabel icon={Stethoscope}>Symptom review</SectionLabel>
        {typeof review.painSeverity === "number" ? (
          <span className="mb-1.5 text-xs font-semibold text-(--text-body) tabular-nums">
            Pain: {review.painSeverity}/10
          </span>
        ) : null}
      </div>
      <dl className="grid grid-cols-3 gap-x-3 gap-y-2">
        {rows.map(({ key, label }) => (
          <div key={key} className="min-w-0">
            <dt className="text-xs font-medium text-(--text-muted)">{label}</dt>
            <dd className="truncate text-sm font-semibold text-(--text-heading)" title={String(review[key])}>
              {review[key]}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function AllergyCard({ allergies }: { allergies?: string }) {
  const trimmed = allergies?.trim();
  const isNoKnown =
    !trimmed ||
    /^(none|no known|nkda|n\/a|no drug allergies|none reported)/i.test(trimmed);
  const usable = isNoKnown ? undefined : usableAllergyLabel(allergies);

  return (
    <div className="min-w-0" data-slot="room-intake-allergies">
      <SectionLabel icon={ShieldAlert}>Allergies</SectionLabel>
      <div className="flex items-center gap-1.5 text-sm">
        {usable ? (
          <span className="flex min-w-0 items-center gap-1 font-bold text-(--danger-fg)">
            <ShieldAlert className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{usable}</span>
          </span>
        ) : trimmed ? (
          <span className="flex min-w-0 items-center gap-1 font-semibold text-(--text-body)">
            <ShieldCheck className="size-3.5 shrink-0 text-(--safe-fg)" aria-hidden />
            <span className="truncate">NKDA (No known)</span>
          </span>
        ) : (
          <NotAnswered />
        )}
      </div>
    </div>
  );
}

function MedicalHistoryCard({ history }: { history?: IntakeStructuredMedicalHistory }) {
  if (!history) return null;
  const conditionLabels = knownConditionLabels(history);

  return (
    <div className="min-w-0" data-slot="room-intake-medical-history">
      <SectionLabel icon={ListChecks}>Past medical history</SectionLabel>
      <div className="flex items-center gap-1.5 text-sm">
        {history.noneReported ? (
          <span className="flex min-w-0 items-center gap-1 font-medium text-(--text-body)">
            <CheckCircle2 className="size-3.5 shrink-0 text-(--safe-fg)" aria-hidden />
            <span className="truncate">None reported</span>
          </span>
        ) : conditionLabels.length > 0 || history.other ? (
          <span className="block truncate font-semibold text-(--text-heading)">
            {[...conditionLabels, history.other].filter(Boolean).join(", ")}
          </span>
        ) : (
          <NotAnswered />
        )}
      </div>
    </div>
  );
}

function VitalsCard({ vitals }: { vitals?: IntakeVitals }) {
  // `!= null`, not truthiness: a typed 0 is a (bad) reading, not "nothing logged".
  const hasVitals = [vitals?.temperatureC, vitals?.systolicBp, vitals?.diastolicBp, vitals?.heartRateBpm, vitals?.spo2Percent].some(
    (value) => value != null,
  );
  // Readings that are not believable as typed show "Too low", "Too high" or
  // "Invalid" instead of the number (pilot feedback).
  const show = (text: string) => (text === "Not recorded" ? "—" : text);

  return (
    <section className="py-3" data-slot="room-intake-vitals">
      <SectionLabel icon={Activity}>Self-reported vitals</SectionLabel>
      {hasVitals ? (
        <div className="grid grid-cols-4 gap-2 text-center">
          <VitalTile
            label="Temp"
            value={show(formatVital("temperatureC", vitals?.temperatureC))}
            isElevated={classifyVital("temperatureC", vitals?.temperatureC) === "ok" && (vitals?.temperatureC ?? 0) >= 38.0}
          />
          <VitalTile
            label="BP"
            value={show(formatBloodPressure(vitals?.systolicBp, vitals?.diastolicBp)).replace(" mmHg", "")}
          />
          <VitalTile label="Pulse" value={show(formatVital("heartRateBpm", vitals?.heartRateBpm))} />
          <VitalTile label="SpO₂" value={show(formatVital("spo2Percent", vitals?.spo2Percent))} />
        </div>
      ) : (
        <p className="text-sm text-(--text-muted) italic">No vitals logged.</p>
      )}
    </section>
  );
}

function VitalTile({
  label,
  value,
  isElevated = false,
}: {
  label: string;
  value: string;
  isElevated?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-lg border px-1.5 py-2",
        isElevated
          ? "border-(--attention-border)/50 bg-(--attention-bg)"
          : "border-(--border-subtle) bg-(--surface-sunken)",
      )}
    >
      <span
        className={cn(
          "mb-0.5 flex items-center gap-1 text-xs font-semibold",
          isElevated ? "text-(--attention-fg)" : "text-(--text-muted)",
        )}
      >
        {isElevated ? <TriangleAlert className="size-3 shrink-0" aria-hidden /> : null}
        {label}
        {isElevated ? <span className="sr-only">(elevated)</span> : null}
      </span>
      <span
        className={cn(
          "text-sm font-bold tabular-nums",
          isElevated ? "text-(--attention-fg)" : "text-(--text-heading)",
        )}
      >
        {value}
      </span>
    </div>
  );
}

function BaselineCard({ form }: { form: BookingIntakeForm }) {
  const details = form.sections?.details;
  const demographics = details?.demographics;
  const age = ageFromDateOfBirth(demographics?.dateOfBirth);
  const sex = demographics?.sex ? SEX_LABELS[demographics.sex] : undefined;
  const medications = details?.medications?.trim();
  const baseline = details?.baselineMeasurements;

  return (
    <section className="pt-3" data-slot="room-intake-baseline">
      <SectionLabel icon={User}>Baseline information</SectionLabel>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-4">
        <BaselineRow label="Patient">{form.patientName ?? "—"}</BaselineRow>
        <BaselineRow label="Age & sex">
          {typeof age === "number" ? `${age} y/o` : "—"}{sex ? ` · ${sex}` : ""}
        </BaselineRow>
        <BaselineRow label="Medications">{medications || "None reported"}</BaselineRow>
        <BaselineRow label="Body metrics">
          {baseline ? `${baseline.heightCm}cm · ${baseline.weightKg}kg` : "Not logged"}
        </BaselineRow>
      </dl>
    </section>
  );
}

function BaselineRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs font-medium text-(--text-muted)">{label}</dt>
      <dd className="truncate text-sm font-semibold text-(--text-heading) tabular-nums">{children}</dd>
    </div>
  );
}

/** Reproductive-health screening, present only when the patient answered it. */
function ReproductiveHealthCard({ health }: { health?: IntakeReproductiveHealth }) {
  if (!health) return null;

  return (
    <section className="py-3" data-slot="room-intake-reproductive-health">
      <SectionLabel icon={Baby}>Reproductive health</SectionLabel>
      <div className="flex flex-wrap gap-1.5 text-xs">
        <span className="rounded-full border border-(--border-subtle) bg-(--surface-card) px-2 py-0.5 font-medium text-(--text-body)">
          Pregnancy: {PREGNANCY_POSSIBILITY_LABELS[health.pregnancyPossibility] ?? health.pregnancyPossibility}
        </span>
        {health.cyclePattern ? (
          <span className="rounded-full border border-(--border-subtle) bg-(--surface-card) px-2 py-0.5 font-medium text-(--text-body)">
            Cycle: {CYCLE_PATTERN_LABELS[health.cyclePattern] ?? health.cyclePattern}
          </span>
        ) : null}
      </div>
    </section>
  );
}

function NotAnswered() {
  return <span className="text-sm text-(--text-subtle) italic">Not answered</span>;
}

function NoIntakePanel() {
  return (
    <div
      data-slot="room-intake-empty"
      className="flex flex-col items-center gap-2 rounded-lg border border-dashed border-(--border-default) p-8 text-center"
    >
      <FileQuestion className="size-6 text-(--text-subtle)" aria-hidden />
      <p className="text-sm font-medium text-(--text-heading)">No intake submitted yet</p>
      <p className="text-sm text-(--text-muted)">
        The patient has not completed their intake form for this booking.
      </p>
    </div>
  );
}
