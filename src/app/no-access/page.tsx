"use client";

import { ShieldQuestion } from "lucide-react";

import { BrandLinkButton } from "@/components/ui/brand";

/**
 * No-role destination (Requirement 4.6).
 *
 * An authenticated session whose `cognito:groups` resolve to no recognised
 * application role is routed here by the route guard instead of `/signIn`,
 * which would otherwise produce a redirect loop.
 *
 * One white card on the public cream page with a 48px way back (DESIGN.md).
 */
export default function NoAccessPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] w-full max-w-md flex-col items-center justify-center px-4 py-6">
      <div
        data-slot="no-access-card"
        className="flex w-full flex-col items-center gap-y-4 rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) p-6 text-center shadow-(--shadow-card)"
      >
        <span
          aria-hidden
          className="flex size-12 items-center justify-center rounded-(--radius-widget) bg-(--surface-brand-soft) text-(--text-heading)"
        >
          <ShieldQuestion className="size-6" />
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight text-(--text-heading)">
          No area assigned
        </h1>
        <p className="text-base leading-relaxed text-(--text-muted)">
          Your account is signed in but has not been assigned to a role yet, so there
          are no areas available to you. Please contact an administrator to have a role
          assigned to your account.
        </p>
        <BrandLinkButton href="/signIn" full className="mt-2">
          Back to sign in
        </BrandLinkButton>
      </div>
    </section>
  );
}
