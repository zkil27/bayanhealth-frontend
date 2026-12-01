"use client";

import { useCallback, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  FileText,
  Lock,
  PenLine,
  Save,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { AccountControls } from "@/components/layout/FloatingSidebar";
import { createIdempotencyKeyManager } from "@/lib/idempotency";
import { useAuthStore } from "@/stores/useAuthStore";
import { SignaturePadDialog } from "@/features/consultation/components/postConsultation/SignatureField";
import { SignaturePreview } from "@/features/consultation/components/postConsultation/SignaturePreview";

import {
  cardClass,
  statusPill,
  DoctorCredentialsSection,
} from "../kyc/DoctorKycView";
import {
  fetchDoctorKyc,
  updateDoctorProfile,
  type DoctorKycBundle,
  type DoctorProfile,
  type DoctorProfileUpdate,
  type DoctorSignaturePoint,
} from "../../lib/api/kyc";

const BIO_MAX = 1000;

function getDoctorInitials(name?: string): string {
  if (!name) return "MD";
  const clean = name.replace(/^Dr\.\s*/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Doctor Identity & Status Cockpit (Left Column).
 *
 * Provides persistent situational awareness of the clinician's verification
 * health, PRC license and consultation signature status.
 *
 * Overhaul Phase 4: one white card with `divide-y` rows (no cream box inside
 * it), and no second section switcher. The "Workspace sections" list here
 * duplicated the tab bar above the workspace, so the profile had two tab
 * systems for the same three panels; the tab bar is the one kept.
 */
function DoctorIdentitySummaryCard({
  profile,
  onSelectTab,
}: {
  profile: DoctorProfile;
  onSelectTab: (tab: ProfileTab) => void;
}) {
  const pill = statusPill(profile.verificationStatus);
  const isApproved = profile.verificationStatus === "approved";
  const initials = getDoctorInitials(profile.fullName);

  return (
    <div className={cn(cardClass, "gap-0 p-0")}>
      {/* Clinician Profile Avatar & Name */}
      <div className="flex items-start gap-3 p-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-(--surface-brand) text-base font-bold text-(--text-on-brand)">
          {initials}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate text-base font-bold text-(--text-heading)">
              {profile.fullName || "Doctor"}
            </h2>
            {isApproved ? (
              <BadgeCheck className="size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
            ) : null}
          </div>
          <span className="truncate text-[13px] text-(--text-muted)">
            {profile.specialty || "General Practice"}
          </span>
          <div className="mt-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                pill.className,
              )}
            >
              {pill.icon}
              {pill.label}
            </span>
          </div>
        </div>
      </div>

      {/* Clinical Credentials Snapshot */}
      <dl className="flex flex-col divide-y divide-(--border-subtle) border-t border-(--border-subtle) text-[13px]">
        <div className="flex min-h-11 items-center justify-between gap-3 px-4">
          <dt className="text-(--text-muted)">PRC license</dt>
          <dd className="font-mono font-semibold text-(--text-heading) tabular-nums">
            {profile.licenseNumber || "—"}
          </dd>
        </div>
        <div className="flex min-h-11 items-center justify-between gap-3 px-4">
          <dt className="text-(--text-muted)">Consult signature</dt>
          <dd>
            {profile.signature ? (
              <span className="inline-flex items-center gap-1 font-semibold text-(--status-available-fg)">
                <CheckCircle2 className="size-3.5" aria-hidden /> On file
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onSelectTab("signature")}
                className="-mr-2 inline-flex min-h-11 items-center gap-1 rounded-(--radius-control) px-2 font-semibold text-(--attention-fg) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
              >
                <AlertCircle className="size-3.5" aria-hidden /> Setup needed
              </button>
            )}
          </dd>
        </div>
        <div className="flex min-h-11 items-center justify-between gap-3 px-4">
          <dt className="text-(--text-muted)">On-demand consults</dt>
          <dd
            className={cn(
              "font-semibold",
              profile.onDemandAvailable
                ? "text-(--status-available-fg)"
                : "text-(--text-muted)",
            )}
          >
            {profile.onDemandAvailable ? "Available" : "Offline"}
          </dd>
        </div>
      </dl>

      {/* Clinical Guidance Footnote */}
      <p className="flex items-start gap-1.5 border-t border-(--border-subtle) px-4 py-3 text-xs leading-relaxed text-(--text-muted)">
        <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-(--status-available-fg)" aria-hidden />
        <span>
          Verified credentials are kept on file in compliance with PRC &amp; DOH Philippine Telehealth practice guidelines.
        </span>
      </p>
    </div>
  );
}

type ProfileTab = "details" | "signature" | "credentials";

const PROFILE_TABS: { id: ProfileTab; label: string; icon: typeof UserRound }[] = [
  { id: "details", label: "Practice Info", icon: UserRound },
  { id: "signature", label: "Signature", icon: PenLine },
  { id: "credentials", label: "Credentials", icon: FileText },
];

/**
 * The doctor's own Profile & Clinical Cockpit.
 */
export function DoctorProfileView() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [activeTab, setActiveTab] = useState<ProfileTab>("details");
  const reload = useCallback(() => setRefreshNonce((n) => n + 1), []);

  const fetcher = useCallback(
    () => fetchDoctorKyc(idToken ?? ""),
    // refreshNonce is intentionally part of identity so a bump refetches.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [idToken, refreshNonce],
  );

  return (
    <AsyncView<DoctorKycBundle> fetcher={fetcher} deps={[idToken, refreshNonce]}>
      {(bundle) => (
        <div data-slot="doctor-profile" className="flex w-full flex-col gap-5">
          <header className="flex flex-col gap-1">
            <h1 className="text-2xl leading-tight font-bold tracking-tight text-(--text-heading)">
              Profile &amp; Credentials
            </h1>
            <p className="text-sm text-(--text-muted)">
              Manage your clinical practitioner details, digital prescription signature, and credentialing documents.
            </p>
          </header>

          <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12">
            {/* Left Master Column: Physician Cockpit Sidebar */}
            <aside className="lg:sticky lg:top-6 lg:col-span-4">
              <DoctorIdentitySummaryCard profile={bundle.profile} onSelectTab={setActiveTab} />
            </aside>

            {/* Right Detail Column: Focused Workspaces */}
            <main className="flex min-w-0 flex-col gap-4 lg:col-span-8">
              {/* Clinical Segmented Tab Bar: the one section switcher. */}
              <div
                role="tablist"
                aria-label="Profile Workspaces"
                className="grid w-full grid-cols-3 gap-1 rounded-(--radius-control-lg) bg-muted p-1"
              >
                {PROFILE_TABS.map(({ id, label, icon: Icon }) => {
                  const selected = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setActiveTab(id)}
                      className={cn(
                        "flex min-h-12 items-center justify-center gap-1.5 rounded-(--radius-control) px-2 text-sm font-semibold transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) sm:min-h-9 sm:px-3",
                        selected
                          ? "bg-(--surface-card) text-(--text-heading) shadow-(--shadow-card)"
                          : "text-(--text-muted) hover:text-(--text-heading)",
                      )}
                    >
                      {/* Icon from `sm` up: on a phone the three labels need the width. */}
                      <Icon className="hidden size-4 shrink-0 sm:block" aria-hidden />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Workspace Panels (Preserving Draft Form State) */}
              <div className={activeTab === "details" ? "block" : "hidden"}>
                <ProfileDetailsSection
                  idToken={idToken ?? ""}
                  profile={bundle.profile}
                  onSaved={reload}
                />
              </div>

              <div className={activeTab === "signature" ? "block" : "hidden"}>
                <SignatureSection
                  idToken={idToken ?? ""}
                  profile={bundle.profile}
                  onSaved={reload}
                />
              </div>

              <div className={activeTab === "credentials" ? "block" : "hidden"}>
                <section className={cardClass}>
                  <DoctorCredentialsSection
                    idToken={idToken ?? ""}
                    bundle={bundle}
                    onChanged={reload}
                  />
                </section>
              </div>

              {/*
                Phones have no rail, and the rail is where dark mode and sign-out
                live, so without this a doctor on a phone could not sign out.
              */}
              <section
                aria-labelledby="profile-account-heading"
                data-slot="profile-account-mobile"
                className={cn(cardClass, "lg:hidden")}
              >
                <h2 id="profile-account-heading" className="mb-2 text-base font-semibold text-(--text-heading)">
                  Account
                </h2>
                <AccountControls className="[&_button]:min-h-12 [&_button]:text-sm" />
              </section>
            </main>
          </div>
        </div>
      )}
    </AsyncView>
  );
}

/**
 * Build the upsert body for a profile save.
 *
 * `PUT /v1/doctors/me/profile` is an upsert, not a patch: `fullName` and
 * `licenseNumber` are required on every call even when the doctor is only
 * editing their bio. Echoing the current values keeps a partial edit from
 * blanking the identity fields, and the server pins them to the reviewed values
 * once verification has passed `draft`/`rejected` anyway.
 */
function toUpsertBody(profile: DoctorProfile, changes: Partial<DoctorProfileUpdate>): DoctorProfileUpdate {
  return {
    fullName: profile.fullName,
    licenseNumber: profile.licenseNumber,
    ...(profile.specialty ? { specialty: profile.specialty } : {}),
    ...(profile.phoneNumber ? { phoneNumber: profile.phoneNumber } : {}),
    ...(profile.onDemandAvailable !== undefined
      ? { onDemandAvailable: profile.onDemandAvailable }
      : {}),
    ...(profile.bio ? { bio: profile.bio } : {}),
    ...changes,
  };
}

function ProfileDetailsSection({
  idToken,
  profile,
  onSaved,
}: {
  idToken: string;
  profile: DoctorProfile;
  onSaved: () => void;
}) {
  const identityLocked =
    profile.verificationStatus === "pending" || profile.verificationStatus === "approved";

  const [fullName, setFullName] = useState(profile.fullName);
  const [licenseNumber, setLicenseNumber] = useState(profile.licenseNumber);
  const [specialty, setSpecialty] = useState(profile.specialty ?? "");
  const [phoneNumber, setPhoneNumber] = useState(profile.phoneNumber ?? "");
  const [onDemandAvailable, setOnDemandAvailable] = useState(profile.onDemandAvailable ?? false);
  const [bio, setBio] = useState(profile.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const keyRef = useRef(createIdempotencyKeyManager());

  const dirty =
    fullName !== profile.fullName ||
    licenseNumber !== profile.licenseNumber ||
    specialty !== (profile.specialty ?? "") ||
    phoneNumber !== (profile.phoneNumber ?? "") ||
    onDemandAvailable !== (profile.onDemandAvailable ?? false) ||
    bio !== (profile.bio ?? "");

  async function save() {
    setError(null);
    setSaved(false);
    setSaving(true);
    try {
      await updateDoctorProfile(
        idToken,
        {
          fullName: identityLocked ? profile.fullName : fullName.trim(),
          licenseNumber: identityLocked ? profile.licenseNumber : licenseNumber.trim(),
          specialty: specialty.trim(),
          phoneNumber: phoneNumber.trim(),
          onDemandAvailable,
          // An empty string is meaningful here: it clears a stored bio, which
          // omitting the field would not.
          bio: bio.trim(),
        },
        keyRef.current.current(),
      );
      keyRef.current.reset();
      setSaved(true);
      toast.success("Profile saved successfully.");
      onSaved();
    } catch {
      const msg = "Could not save your profile. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section data-slot="profile-details" className={cardClass}>
      <div className="flex flex-col gap-1 border-b border-(--border-subtle) pb-3">
        <div className="flex items-center gap-2">
          <UserRound className="size-4 text-(--text-subtle)" aria-hidden />
          <h2 className="text-base font-semibold text-(--text-heading)">Practice &amp; Personal Details</h2>
        </div>
        <p className="text-[13px] text-(--text-muted)">
          Public information shown on your clinical profile and booking details.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field
          label="Full name"
          value={fullName}
          onChange={setFullName}
          disabled={identityLocked || saving}
          locked={identityLocked}
          lockHint="Reviewed as part of your credentials."
          maxLength={200}
        />
        <Field
          label="License number"
          value={licenseNumber}
          onChange={setLicenseNumber}
          disabled={identityLocked || saving}
          locked={identityLocked}
          lockHint="Reviewed as part of your credentials."
          maxLength={100}
        />
        <Field
          label="Specialty"
          value={specialty}
          onChange={setSpecialty}
          disabled={saving}
          maxLength={120}
          placeholder="e.g. Family Medicine"
        />
        <Field
          label="Phone number"
          value={phoneNumber}
          onChange={setPhoneNumber}
          disabled={saving}
          maxLength={40}
          placeholder="e.g. +63 917 000 0000"
        />
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-medium text-(--text-body)">
          Bio{" "}
          <span className="font-normal text-(--text-subtle)">
            — shown on your profile ({bio.length}/{BIO_MAX})
          </span>
        </span>
        <Textarea
          value={bio}
          rows={4}
          maxLength={BIO_MAX}
          disabled={saving}
          placeholder="A few lines about your practice, training, and the patients you see."
          onChange={(event) => setBio(event.target.value)}
        />
      </label>

      <label className="flex min-h-14 items-center gap-3 border-y border-(--border-subtle) py-3">
        <Switch
          checked={onDemandAvailable}
          disabled={saving}
          onCheckedChange={(value) => setOnDemandAvailable(Boolean(value))}
        />
        <span className="flex min-w-0 flex-col">
          <span className="text-sm font-semibold text-(--text-heading)">
            Accept on-demand consultations
          </span>
          <span className="text-sm text-(--text-muted)">
            Patients waiting for the next available doctor can be matched to you.
          </span>
        </span>
      </label>

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          onClick={save}
          disabled={saving || !dirty}
          className="h-12 w-full shrink-0 sm:h-9 sm:w-auto"
        >
          {saving ? <Spinner /> : <Save className="size-4" aria-hidden />} Save changes
        </Button>
      </div>

      {error ? (
        <span role="alert" className="sr-only">
          {error}
        </span>
      ) : null}
    </section>
  );
}

/**
 * The signature specimen the consultation workspace signs with.
 *
 * This is the fix for the worst part of the post-consult flow: a doctor used to
 * draw their signature by hand on a 500x200 canvas for every single document, on
 * every consultation, with the canvas opening over the document they were
 * supposed to be reading. Drawn once here, signing a document becomes a
 * confirmation.
 *
 * It is deliberately labelled as a convenience rather than as an identity
 * credential. The evidentiary signature is still the one committed with each
 * artifact finalization, which the server stamps with its own digest and
 * timestamp at signing time.
 */
function SignatureSection({
  idToken,
  profile,
  onSaved,
}: {
  idToken: string;
  profile: DoctorProfile;
  onSaved: () => void;
}) {
  const [strokes, setStrokes] = useState<DoctorSignaturePoint[][]>([]);
  const [signerName, setSignerName] = useState(profile.signature?.signerName ?? profile.fullName);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const keyRef = useRef(createIdempotencyKeyManager());

  async function commit(signature: DoctorProfileUpdate["signature"]) {
    setError(null);
    setSaving(true);
    try {
      await updateDoctorProfile(idToken, toUpsertBody(profile, { signature }), keyRef.current.current());
      keyRef.current.reset();
      setStrokes([]);
      toast.success("Digital signature specimen saved.");
      onSaved();
    } catch {
      const msg = "Could not save your signature. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section data-slot="profile-signature" className={cardClass}>
      <div className="flex flex-col gap-1 border-b border-(--border-subtle) pb-3">
        <div className="flex items-center gap-2">
          <PenLine className="size-4 text-(--text-subtle)" aria-hidden />
          <h2 className="text-base font-semibold text-(--text-heading)">Clinical Digital Signature</h2>
        </div>
        <p className="text-[13px] text-(--text-muted)">
          Draw your signature specimen once. Signing a prescription, medical certificate, or treatment plan
          then becomes a single confirmation instead of redrawing every time.
        </p>
      </div>

      {profile.signature ? (
        // The specimen on file, as one row between rules (no box in the card).
        // The preview keeps a white ground so the ink reads as on paper.
        <div className="flex flex-wrap items-center gap-4 border-b border-(--border-subtle) pb-3">
          <div className="flex items-center justify-center rounded-(--radius-widget) border border-(--border-subtle) bg-(--white) p-2">
            <SignaturePreview strokes={profile.signature.strokes} className="h-12 max-w-[220px]" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-semibold text-(--text-heading)">
              {profile.signature.signerName}
            </span>
            <span className="text-xs text-(--text-muted) tabular-nums">
              Saved {new Date(profile.signature.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <Button
            type="button"
            variant="destructive"
            className="ml-auto h-12 sm:h-9"
            disabled={saving}
            onClick={() => commit(null)}
          >
            <Trash2 className="size-4" aria-hidden /> Remove
          </Button>
        </div>
      ) : (
        <p className="flex items-start gap-2 rounded-(--radius-widget) border border-(--attention-border)/40 bg-(--attention-bg) px-3.5 py-3 text-sm text-(--attention-fg)">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
          You have no signature on file, so every document still asks you to draw one.
        </p>
      )}

      <div className="flex flex-col gap-3">
        <label className="flex max-w-sm flex-col gap-1">
          <span className="text-sm font-medium text-(--text-body)">
            Name as it should appear
          </span>
          <Input
            value={signerName}
            maxLength={120}
            disabled={saving}
            onChange={(event) => setSignerName(event.target.value)}
          />
        </label>

        <SignaturePadDialog onSave={setStrokes} />

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            className="h-12 w-full shrink-0 sm:h-9 sm:w-auto"
            disabled={saving || strokes.length === 0 || signerName.trim().length === 0}
            onClick={() => commit({ signerName: signerName.trim(), strokes })}
          >
            {saving ? <Spinner /> : <Save className="size-4" aria-hidden />}
            {profile.signature ? "Replace signature" : "Save signature"}
          </Button>
          {strokes.length === 0 ? (
            <span className="text-sm text-(--text-subtle)">
              Draw above and press save on the pad first.
            </span>
          ) : null}
        </div>
      </div>

      {error ? (
        <span role="alert" className="sr-only">
          {error}
        </span>
      ) : null}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  disabled,
  locked,
  lockHint,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  locked?: boolean;
  lockHint?: string;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <label className="flex min-w-0 flex-col gap-1">
      <span className="flex items-center gap-1.5 text-sm font-medium text-(--text-body)">
        {label}
        {locked ? <Lock className="size-3.5 text-(--text-subtle)" /> : null}
      </span>
      <Input
        value={value}
        disabled={disabled}
        maxLength={maxLength}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
      />
      {locked && lockHint ? (
        <span className="text-xs text-(--text-subtle)">{lockHint}</span>
      ) : null}
    </label>
  );
}

export default DoctorProfileView;
