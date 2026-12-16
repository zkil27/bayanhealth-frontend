"use client";

import { useCallback, useRef, useState } from "react";
import {
  AlertCircle,
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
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
  pillButtonClass,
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
 * health, PRC license, consultation signature status, and quick navigation.
 */
function DoctorIdentitySummaryCard({
  profile,
  activeTab,
  onSelectTab,
}: {
  profile: DoctorProfile;
  activeTab: string;
  onSelectTab: (tab: string) => void;
}) {
  const pill = statusPill(profile.verificationStatus);
  const isApproved = profile.verificationStatus === "approved";
  const initials = getDoctorInitials(profile.fullName);

  return (
    <div className={cn(cardClass, "gap-4")}>
      {/* Clinician Profile Avatar & Name */}
      <div className="flex items-start gap-3.5">
        <div className="flex size-13 shrink-0 items-center justify-center rounded-full bg-(--surface-brand) font-display m-label-md font-bold text-(--text-on-brand)">
          {initials}
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-center gap-1.5">
            <h2 className="truncate font-display text-base font-bold text-(--text-heading)">
              {profile.fullName || "Doctor"}
            </h2>
            {isApproved ? (
              <BadgeCheck className="size-4 shrink-0 text-(--status-available-fg)" />
            ) : null}
          </div>
          <span className="truncate text-xs font-medium text-(--text-muted)">
            {profile.specialty || "General Practice"}
          </span>
          <div className="mt-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold",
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
      <div className="flex flex-col gap-2 rounded-xl border border-(--border-subtle) bg-(--surface-warm-soft) p-3 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-(--text-muted)">PRC License</span>
          <span className="font-mono font-semibold text-(--text-heading)">
            {profile.licenseNumber || "—"}
          </span>
        </div>
        <div className="flex items-center justify-between border-t border-(--border-subtle) pt-2">
          <span className="text-(--text-muted)">Consult Signature</span>
          {profile.signature ? (
            <span className="inline-flex items-center gap-1 font-medium text-(--status-available-fg)">
              <CheckCircle2 className="size-3.5" /> On File
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onSelectTab("signature")}
              className="inline-flex items-center gap-1 font-semibold text-(--status-soon-fg) hover:underline"
            >
              <AlertCircle className="size-3.5" /> Setup needed
            </button>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-(--border-subtle) pt-2">
          <span className="text-(--text-muted)">On-Demand Consults</span>
          <span
            className={cn(
              "font-medium",
              profile.onDemandAvailable
                ? "text-(--status-available-fg)"
                : "text-(--text-muted)",
            )}
          >
            {profile.onDemandAvailable ? "Available" : "Offline"}
          </span>
        </div>
      </div>

      {/* Fast Navigation Shortcut List */}
      {/*
        Desktop-only: below `lg` this card stacks above the workspace, whose
        own tab bar switches the same three sections, so the list was a
        duplicate whose taps changed content out of sight below the fold.
      */}
      <nav aria-label="Profile navigation" className="flex flex-col gap-1 border-t border-(--border-subtle) pt-3 max-lg:hidden">
        <span className="mb-1 px-2.5 m-caption text-(--text-muted)">Workspace sections</span>
        <button
          type="button"
          onClick={() => onSelectTab("details")}
          className={cn(
            "flex min-h-(--d-row) items-center justify-between rounded-(--m-radius-md) px-2.5 text-left m-label-sm font-medium transition-colors duration-(--m-dur-quick)",
            activeTab === "details"
              ? "bg-(--surface-accent-soft) font-semibold text-(--status-available-fg)"
              : "text-(--text-body) hover:bg-(--surface-warm-soft)",
          )}
        >
          <span className="flex items-center gap-2">
            <UserRound className="size-3.5" /> Practice details
          </span>
          <span className="m-caption opacity-80">Edit</span>
        </button>
        <button
          type="button"
          onClick={() => onSelectTab("signature")}
          className={cn(
            "flex min-h-(--d-row) items-center justify-between rounded-(--m-radius-md) px-2.5 text-left m-label-sm font-medium transition-colors duration-(--m-dur-quick)",
            activeTab === "signature"
              ? "bg-(--surface-accent-soft) font-semibold text-(--status-available-fg)"
              : "text-(--text-body) hover:bg-(--surface-warm-soft)",
          )}
        >
          <span className="flex items-center gap-2">
            <PenLine className="size-3.5" /> Clinical signature
          </span>
          <span className="m-caption opacity-80">
            {profile.signature ? "Active" : "Pending"}
          </span>
        </button>
        <button
          type="button"
          onClick={() => onSelectTab("credentials")}
          className={cn(
            "flex min-h-(--d-row) items-center justify-between rounded-(--m-radius-md) px-2.5 text-left m-label-sm font-medium transition-colors duration-(--m-dur-quick)",
            activeTab === "credentials"
              ? "bg-(--surface-accent-soft) font-semibold text-(--status-available-fg)"
              : "text-(--text-body) hover:bg-(--surface-warm-soft)",
          )}
        >
          <span className="flex items-center gap-2">
            <FileText className="size-3.5" /> Credentials &amp; KYC
          </span>
          <span className="m-caption opacity-80">{pill.label}</span>
        </button>
      </nav>

      {/* Clinical Guidance Footnote */}
      <div className="rounded-(--m-radius-md) bg-(--surface-sunken) p-3 m-caption font-normal text-(--text-muted) dark:bg-(--surface-raised)">
        <p className="flex items-start gap-1.5">
          <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-(--action-primary)" />
          <span>
            Verified credentials are kept on file in compliance with PRC &amp; DOH Philippine Telehealth practice guidelines.
          </span>
        </p>
      </div>
    </div>
  );
}

/**
 * The doctor's own Profile & Clinical Cockpit.
 */
export function DoctorProfileView() {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const [refreshNonce, setRefreshNonce] = useState(0);
  const [activeTab, setActiveTab] = useState<string>("details");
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
        <div data-slot="doctor-profile" className="flex w-full flex-col gap-6">
          <header className="flex flex-col gap-1">
            <h1 className="font-display m-heading-md text-(--text-heading) lg:m-heading-lg">
              Profile &amp; Credentials
            </h1>
            <p className="m-body-md text-(--text-muted)">
              Manage your clinical practitioner details, digital prescription signature, and credentialing documents.
            </p>
          </header>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
            {/* Left Master Column: Physician Cockpit Sidebar */}
            <aside className="lg:col-span-4 xl:col-span-4 lg:sticky lg:top-6">
              <DoctorIdentitySummaryCard
                profile={bundle.profile}
                activeTab={activeTab}
                onSelectTab={setActiveTab}
              />
            </aside>

            {/* Right Detail Column: Focused Workspaces */}
            <main className="flex flex-col gap-4 lg:col-span-8 xl:col-span-8">
              {/* Clinical Segmented Tab Bar */}
              <div
                role="tablist"
                aria-label="Profile Workspaces"
                className="grid w-full grid-cols-3 gap-1 rounded-(--m-radius-md) bg-(--surface-sunken) p-1 dark:bg-(--surface-raised)"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "details"}
                  onClick={() => setActiveTab("details")}
                  className={cn(
                    "flex min-h-(--m-target) min-w-0 items-center justify-center gap-1.5 rounded-(--m-radius-sm) px-1.5 m-label-sm whitespace-nowrap transition-colors duration-(--m-dur-quick) select-none lg:min-h-(--d-control) lg:px-3",
                    activeTab === "details"
                      ? "bg-(--surface-card) text-(--text-heading) shadow-(--m-elev-float)"
                      : "text-(--text-muted) m-press hover:text-(--text-heading)",
                  )}
                >
                  <UserRound className={cn("size-4 shrink-0", activeTab === "details" ? "text-(--status-available-fg)" : "text-(--text-muted)")} />
                  <span>Practice</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "signature"}
                  onClick={() => setActiveTab("signature")}
                  className={cn(
                    "flex min-h-(--m-target) min-w-0 items-center justify-center gap-1.5 rounded-(--m-radius-sm) px-1.5 m-label-sm whitespace-nowrap transition-colors duration-(--m-dur-quick) select-none lg:min-h-(--d-control) lg:px-3",
                    activeTab === "signature"
                      ? "bg-(--surface-card) text-(--text-heading) shadow-(--m-elev-float)"
                      : "text-(--text-muted) m-press hover:text-(--text-heading)",
                  )}
                >
                  <PenLine className={cn("size-4 shrink-0", activeTab === "signature" ? "text-(--status-available-fg)" : "text-(--text-muted)")} />
                  <span>Signature</span>
                </button>

                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === "credentials"}
                  onClick={() => setActiveTab("credentials")}
                  className={cn(
                    "flex min-h-(--m-target) min-w-0 items-center justify-center gap-1.5 rounded-(--m-radius-sm) px-1.5 m-label-sm whitespace-nowrap transition-colors duration-(--m-dur-quick) select-none lg:min-h-(--d-control) lg:px-3",
                    activeTab === "credentials"
                      ? "bg-(--surface-card) text-(--text-heading) shadow-(--m-elev-float)"
                      : "text-(--text-muted) m-press hover:text-(--text-heading)",
                  )}
                >
                  <FileText className={cn("size-4 shrink-0", activeTab === "credentials" ? "text-(--status-available-fg)" : "text-(--text-muted)")} />
                  <span>Credentials</span>
                </button>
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
                <h2 id="profile-account-heading" className="mb-2 text-sm font-bold text-(--text-heading)">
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
          <UserRound className="size-5 text-(--text-heading)" />
          <h2 className="m-label-lg font-bold text-(--text-heading) lg:m-label-md lg:font-bold">Practice &amp; personal details</h2>
        </div>
        <p className="m-body-sm text-(--text-muted)">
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
        <span className="m-label-sm font-medium text-(--text-body)">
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
          className="min-h-28 rounded-(--m-radius-md) text-base lg:text-sm"
          onChange={(event) => setBio(event.target.value)}
        />
      </label>

      <label className="flex min-h-(--m-row) items-center gap-3 rounded-(--m-radius-md) border border-(--border-subtle) px-4 py-3">
        <Switch
          checked={onDemandAvailable}
          disabled={saving}
          onCheckedChange={(value) => setOnDemandAvailable(Boolean(value))}
        />
        <span className="flex min-w-0 flex-col">
          <span className="m-label-md font-bold text-(--text-heading)">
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
          className={cn(pillButtonClass, "h-14 w-full shrink-0 m-label-md font-bold sm:h-(--d-control) sm:w-auto sm:px-5 sm:m-label-sm")}
        >
          {saving ? <Spinner /> : <Save className="size-4" />} Save changes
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
          <PenLine className="size-5 text-(--text-heading)" />
          <h2 className="text-base font-bold text-(--text-heading)">Clinical Digital Signature</h2>
        </div>
        <p className="text-xs text-(--text-muted)">
          Draw your signature specimen once. Signing a prescription, medical certificate, or treatment plan
          then becomes a single confirmation instead of redrawing every time.
        </p>
      </div>

      {profile.signature ? (
        <div className="flex flex-wrap items-center gap-4 rounded-[14px] border border-(--border-subtle) bg-(--surface-warm-soft) px-4 py-3">
          <div className="flex items-center justify-center rounded-(--m-radius-sm) border border-(--border-subtle) bg-(--white) p-2">
            <SignaturePreview strokes={profile.signature.strokes} className="h-12 max-w-[220px]" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate m-label-md font-bold text-(--text-heading)">
              {profile.signature.signerName}
            </span>
            <span className="text-xs text-(--text-muted)">
              Saved {new Date(profile.signature.updatedAt).toLocaleDateString()}
            </span>
          </div>
          <Button
            type="button"
            variant="ghost"
            className="ml-auto rounded-full text-(--danger-fg) hover:bg-(--danger-bg)"
            disabled={saving}
            onClick={() => commit(null)}
          >
            <Trash2 className="size-4" /> Remove
          </Button>
        </div>
      ) : (
        <p className="flex items-start gap-2 rounded-[14px] border border-(--status-soon-fg)/40 bg-(--status-soon-bg) px-3.5 py-3 text-sm text-(--status-soon-fg)">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" />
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
            className="rounded-[10px]"
            onChange={(event) => setSignerName(event.target.value)}
          />
        </label>

        <SignaturePadDialog onSave={setStrokes} />

        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            className={cn(pillButtonClass, "h-14 w-full shrink-0 m-label-md font-bold sm:h-(--d-control) sm:w-auto sm:px-5 sm:m-label-sm")}
            disabled={saving || strokes.length === 0 || signerName.trim().length === 0}
            onClick={() => commit({ signerName: signerName.trim(), strokes })}
          >
            {saving ? <Spinner /> : <Save className="size-4" />}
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
      <span className="flex items-center gap-1.5 m-label-sm font-medium text-(--text-body)">
        {label}
        {locked ? <Lock className="size-3.5 text-(--text-subtle)" /> : null}
      </span>
      <Input
        value={value}
        disabled={disabled}
        maxLength={maxLength}
        placeholder={placeholder}
        // 48px and 16px text on phones (16px stops iOS zooming on focus); desktop density from `lg`.
        className="h-12 rounded-(--m-radius-md) px-3.5 text-base lg:h-(--d-control) lg:text-sm"
        onChange={(event) => onChange(event.target.value)}
      />
      {locked && lockHint ? (
        <span className="m-caption font-normal text-(--text-muted)">{lockHint}</span>
      ) : null}
    </label>
  );
}

export default DoctorProfileView;
