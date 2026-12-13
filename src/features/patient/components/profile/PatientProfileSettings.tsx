"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  Bell,
  ChevronRight,
  CircleHelp,
  Lock,
  LogOut,
  Moon,
  Phone,
  SlidersHorizontal,
  TriangleAlert,
  User,
  Users,
} from "lucide-react";

import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import { cn, deriveDisplayName, initialsOf } from "@/lib/utils";
import { useAuthStore, useUserId } from "@/stores/useAuthStore";
import { useProfile } from "@/hooks/useProfile";
import { patientPageClass } from "@/features/patient/components/PatientPage";
import { PatientPageHeader } from "@/features/patient/components/PatientPageHeader";
import { useSignOut } from "@/hooks/use-sign-out";
import { Avatar, Chip } from "@/features/patient/components/redesign/primitives";

/**
 * `/patient/profile` — patient profile & settings (Figma S3).
 *
 * What this replaces: a two-tab "User Data" page (`AppHeaderSimple` + Profile /
 * Doctor Preferences tabs) that rendered in its own layout, so tapping the
 * Profile nav tab dropped the patient out of `PatientShell` and the navigation
 * disappeared — on the one screen that holds "Sign out". Both editors survive as
 * their own routes, reached from the rows below; the shell now wraps them.
 *
 * Only rows with something real behind them are interactive:
 *
 * - **Personal details**, **Allergies** → `/patient/profile/details`, the existing
 *   profile form. `PUT /v1/patients/me/profile` stores `fullName`; the rest of
 *   that form is session-scoped, which `useProfile` already states outright
 *   (`isPersisted: false`, `isNamePersisted: true`).
 * - **Doctor preferences** → `/patient/profile/doctor-preferences`.
 * - **Dark mode** → `next-themes`, the real theme the app already ships.
 * - **Privacy & data** → `/privacy`, the standing public policy page.
 * - **Sign out** → {@link useSignOut}.
 *
 * The rest of the design's rows — emergency contact, family members, language,
 * reminders, help & support — have no field in `PatientProfile` (which holds
 * `patientId`, `fullName`, `createdAt`, `updatedAt` and nothing else) and no
 * endpoint anywhere in the contract. They are rendered visibly disabled with a
 * "Soon" badge, the same treatment the home service tiles use, rather than
 * wired to nothing or filled with the design's placeholder values
 * ("Juan D.", "Nanay Rosa · 68").
 */
export function PatientProfileSettings() {
  const userId = useUserId();
  const email = useAuthStore((s) => s.session?.email ?? "");
  const { profile, isLoading } = useProfile(userId);
  const { signOut, pending } = useSignOut();

  // The stored name wins; an email-derived one is a fallback for a patient who
  // has not saved a profile yet, never presented as if they had.
  const storedName = profile?.name?.trim();
  const displayName = storedName || (email ? deriveDisplayName(email) : "");

  const allergens = [
    ...(profile?.allergens ?? []),
    ...(profile?.otherAllergens?.trim() ? [profile.otherAllergens.trim()] : []),
  ].filter(Boolean);

  return (
    <div
      data-slot="patient-profile-page"
      className="flex min-h-full w-full min-w-0 flex-col justify-start"
    >
      <PatientPageHeader title="Profile" />
      <section
        data-slot="patient-profile"
        className={patientPageClass("narrow", "gap-6 pt-1")}
      >
        <div className="flex items-center gap-4">
          <Avatar size={64}>{initialsOf(displayName)}</Avatar>
          <div className="flex min-w-0 flex-col">
          {isLoading ? (
            <span className="flex items-center gap-2 m-body-md text-(--text-muted)">
              <Spinner className="size-4" />
              Loading your profile…
            </span>
          ) : (
            <>
              <p className="truncate m-heading-sm text-(--text-heading)">
                {displayName || "Your profile"}
              </p>
              {email ? (
                <p className="truncate m-body-md text-(--text-muted)">{email}</p>
              ) : null}
            </>
          )}
          </div>
        </div>

        <SettingsCard label="Your details">
          <Row
            icon={<User />}
            label="Personal details"
            href="/patient/profile/details"
          />
          <Row
            icon={<TriangleAlert />}
            label="Allergies"
            href="/patient/profile/details"
            trailing={
              allergens.length > 0 ? (
                <span className="flex flex-wrap justify-end gap-1">
                  {allergens.slice(0, 2).map((allergen) => (
                    <Chip key={allergen} tone="danger">
                      {allergen}
                    </Chip>
                  ))}
                  {allergens.length > 2 ? (
                    <Chip tone="neutral">+{allergens.length - 2}</Chip>
                  ) : null}
                </span>
              ) : (
                <span className="m-body-sm text-(--text-subtle)">Not set</span>
              )
            }
          />
          <Row
            icon={<SlidersHorizontal />}
            label="Preferences"
            href="/patient/profile/doctor-preferences"
          />
          <Row icon={<Phone />} label="Emergency contact" soon />
          <Row icon={<Users />} label="Family members" soon />
        </SettingsCard>

        {/*
          Renamed from "Preferences" so it does not collide with the
          Preferences row above. The "Language · Soon" row is gone: the app is
          English-only (pilot decision 2026-11-03).
        */}
        <SettingsCard label="App settings">
          <DarkModeRow />
          <Row
            icon={<Lock />}
            label="Privacy & data"
            href="/privacy"
          />
          <Row icon={<Bell />} label="Reminders" soon />
          <Row icon={<CircleHelp />} label="Help & support" soon />
        </SettingsCard>

        <SettingsCard label="Session">
          <Row
            icon={<LogOut />}
            label={pending ? "Signing out…" : "Sign out"}
            danger
            onClick={() => void signOut()}
            disabled={pending}
          />
        </SettingsCard>
      </section>
    </div>
  );
}

/** Dark mode, wired to the real `next-themes` theme. */
function DarkModeRow() {
  const { resolvedTheme, setTheme } = useTheme();
  // `resolvedTheme` is undefined until `next-themes` has read the DOM class its
  // pre-paint inline script set, so the first client render cannot know the
  // theme. The switch is held disabled for that one render rather than drawn
  // "off" and then flipped on. Same mount guard, and the same lint exemption,
  // as `components/blocks/ModeToggle.tsx`.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <Row
      icon={<Moon />}
      label="Dark mode"
      trailing={
        <Switch
          checked={isDark}
          disabled={!mounted}
          onCheckedChange={(checked) => setTheme(checked ? "dark" : "light")}
          aria-label="Dark mode"
        />
      }
    />
  );
}

function SettingsCard({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <h2 className="px-1 m-label-sm text-(--text-muted)">
        {label}
      </h2>
      <div className="divide-y divide-(--border-subtle) overflow-hidden rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card)">
        {children}
      </div>
    </div>
  );
}

/**
 * One settings row. Renders as a link, a button, or inert content depending on
 * what it actually does — a row with `soon` is never focusable, so the keyboard
 * order matches what can be used.
 */
function Row({
  icon,
  label,
  href,
  onClick,
  trailing,
  danger,
  soon,
  disabled,
}: {
  icon: ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
  trailing?: ReactNode;
  danger?: boolean;
  soon?: boolean;
  disabled?: boolean;
}) {
  const body = (
    <>
      <span
        className={cn(
          "flex size-10 shrink-0 items-center justify-center rounded-(--m-radius-md) [&_svg]:size-5",
          danger
            ? "bg-(--danger-bg) text-(--danger-fg)"
            : soon
              ? "bg-(--surface-sunken) text-(--text-subtle) dark:bg-(--surface-raised)"
              : "bg-(--folk-teal-bg) text-(--folk-teal-fg)",
        )}
      >
        {icon}
      </span>
      <span
        className={cn(
          "flex-1 text-left m-label-md",
          danger
            ? "text-(--danger-fg)"
            : soon
              ? "text-(--text-subtle)"
              : "text-(--text-heading)",
        )}
      >
        {label}
      </span>
      {trailing}
      {soon ? (
        <span className="shrink-0 rounded-(--m-radius-sm) bg-(--status-soon-bg) px-2 py-0.5 m-caption font-bold text-(--status-soon-fg)">
          Soon
        </span>
      ) : href ? (
        <ChevronRight className="size-5 shrink-0 text-(--text-subtle)" aria-hidden />
      ) : null}
    </>
  );

  const shell =
    "flex min-h-(--m-row) w-full items-center gap-4 px-4 py-2 text-left transition-colors";

  if (soon) {
    return (
      <div
        aria-disabled="true"
        title={`${label} — coming soon`}
        className={cn(shell, "cursor-not-allowed")}
      >
        {body}
      </div>
    );
  }

  if (href) {
    return (
      <Link
        href={href}
        className={cn(
          shell,
          "m-press hover:bg-(--action-secondary-hover-surface) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)",
        )}
      >
        {body}
      </Link>
    );
  }

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          shell,
          "m-press hover:bg-(--action-secondary-hover-surface) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring) disabled:cursor-not-allowed disabled:opacity-60",
        )}
      >
        {body}
      </button>
    );
  }

  return <div className={cn(shell, "cursor-default")}>{body}</div>;
}
