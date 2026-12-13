"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  FlaskConical,
  HeartHandshake,
  Pill,
  ShieldCheck,
  X,
} from "lucide-react";

import { cn } from "@/lib/utils";
import {
  dismissStorageKey,
  getPartnerOffer,
  type PartnerIconKind,
  type PartnerSlotId,
  type PartnerTone,
} from "./partnerCatalog";

const TONE_WELL: Record<PartnerTone, string> = {
  lagoon: "border-(--folk-lagoon-border) bg-(--folk-lagoon-bg) text-(--folk-lagoon-fg)",
  coral: "border-(--folk-coral-border) bg-(--folk-coral-bg) text-(--folk-coral-fg)",
  sun: "border-(--folk-sun-border) bg-(--folk-sun-bg) text-(--folk-sun-fg)",
  teal: "border-(--folk-teal-border) bg-(--folk-teal-bg) text-(--folk-teal-fg)",
};

function PartnerGlyph({ kind }: { kind: PartnerIconKind }) {
  switch (kind) {
    case "pharmacy":
      return <Pill className="size-5" aria-hidden />;
    case "diagnostics":
      return <FlaskConical className="size-5" aria-hidden />;
    case "coverage":
      return <ShieldCheck className="size-5" aria-hidden />;
    case "wellness":
    default:
      return <HeartHandshake className="size-5" aria-hidden />;
  }
}

interface SponsoredPartnerCardProps {
  slot: PartnerSlotId;
  className?: string;
}

/**
 * Non-obstructive native healthcare partner card (Grab/Uber partner-card
 * pattern adapted for clinical telehealth).
 *
 * Guardrails enforced by construction:
 * - Explicit "Sponsored · Partner" or "Partner service · Optional" badge.
 * - Calm outlined secondary CTA (never solid Bayan Teal `--action-primary` or
 *   Emergency Red `--danger-*`, so clinical CTAs stay unmistakably distinct).
 * - Zero layout shift, zero autoplay media, and a 1-tap session dismiss button.
 */
export function SponsoredPartnerCard({
  slot,
  className,
}: SponsoredPartnerCardProps) {
  const offer = getPartnerOffer(slot);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!offer || typeof window === "undefined") return;
    try {
      if (window.sessionStorage.getItem(dismissStorageKey(offer.id)) === "1") {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setDismissed(true);
      }
    } catch {
      // Blocked storage: keep visible without crashing.
    }
  }, [offer]);

  if (!offer || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.sessionStorage.setItem(dismissStorageKey(offer.id), "1");
    } catch {
      // Ignore storage failures.
    }
  };

  return (
    <aside
      aria-label={`Sponsored partner: ${offer.partnerName}`}
      data-slot="sponsored-partner-card"
      data-partner-slot={slot}
      className={cn(
        "relative rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) p-3.5 sm:p-4 shadow-(--shadow-xs)",
        className,
      )}
    >
      {/* Top transparency strip + 1-tap dismiss */}
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded-(--radius-pill) border border-(--border-subtle) bg-(--surface-warm-soft) px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-(--text-muted)">
          {offer.badgeLabel}
        </span>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label={`Hide ${offer.partnerName} suggestion`}
          title="Hide suggestion"
          className="-mr-1.5 -mt-1 flex size-9 shrink-0 items-center justify-center rounded-full text-(--text-subtle) transition-colors hover:bg-(--surface-warm) hover:text-(--text-heading) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          <X className="size-3.5" aria-hidden />
        </button>
      </div>

      {/* Main native partner body */}
      <div className="mt-2.5 flex items-start gap-3">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl border",
            TONE_WELL[offer.tone],
          )}
        >
          <PartnerGlyph kind={offer.icon} />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-[11.5px] font-semibold text-(--text-muted)">
            {offer.partnerName}
          </p>
          <h3 className="mt-0.5 text-[14px] font-bold leading-snug text-(--text-heading)">
            {offer.headline}
          </h3>
          <p className="mt-1 text-[12.5px] leading-relaxed text-(--text-muted)">
            {offer.description}
          </p>
        </div>
      </div>

      {/* Optional footnote + calm outlined CTA (never competes with clinical Teal CTA) */}
      <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        {offer.footnote ? (
          <p className="text-[11.5px] leading-snug text-(--text-subtle)">
            {offer.footnote}
          </p>
        ) : (
          <span className="hidden sm:block" />
        )}

        <Link
          href={offer.href}
          className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1 rounded-(--radius-pill) border border-(--border-default) bg-(--surface-raised) px-3.5 text-xs font-semibold text-(--text-heading) transition-colors hover:border-(--action-primary) hover:text-(--action-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          <span>{offer.ctaLabel}</span>
          <ChevronRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </aside>
  );
}
