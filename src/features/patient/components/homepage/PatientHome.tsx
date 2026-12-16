"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  BriefcaseMedical,
  CalendarClock,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileText,
  FlaskConical,
  HeartPulse,
  Info,
  LayoutGrid,
  Phone,
  Pill,
  Search,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Video,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { CardSkeleton } from "@/components/ui/skeleton";
import { ListGroup, ListItem, SectionHeader } from "@/components/ui/list-item";
import { Tile, type TileTone } from "@/components/ui/tile";
import { cn, formatDoctorName } from "@/lib/utils";
import { useAuthStore } from "@/stores/useAuthStore";
import { derivePatientHomeState, type PatientHomeDerivation } from "@/lib/patient/patientHomeState";
import { fetchBookingPage, type BookingListItem } from "@/features/booking/lib/api/bookingList";
import { fetchDoctorPublicProfile } from "@/features/booking/lib/api/doctors";
import { formatConsultationDateTime } from "@/lib/consultation-time";
import { BrandLinkButton } from "@/features/patient/components/redesign/primitives";
import { patientPageClass } from "@/features/patient/components/PatientPage";
import { getActiveConsultation } from "@/lib/patient/activeConsultationStorage";
import { FolkMosaicBand } from "@/components/primitives/FilipinoPattern";
import { Illustration } from "@/components/primitives/Illustration";
import { SponsoredPartnerCard } from "@/features/patient/components/partner";
import { computeStaggerDelayMs } from "@/lib/motion/patientReveal";
import { usePlayOnce } from "@/hooks/use-motion-moment";
import { useIsBreakpoint } from "@/hooks/use-is-breakpoint";

/** Quick triage symptoms tailored for elderly and family users (text-only, no emojis). */
const QUICK_SYMPTOMS = [
  { label: "Fever", query: "lagnat" },
  { label: "Cough and colds", query: "ubo-sipon" },
  { label: "Headache", query: "sakit-ng-ulo" },
  { label: "Stomach ache", query: "sakit-ng-tiyan" },
  { label: "Itching", query: "pangangati" },
  { label: "Body aches", query: "sakit-ng-katawan" },
] as const;

const CONSULT_NOW_HREF = "/patient/booking/createBooking?mode=on-demand&serviceRequested=teleconsult";

/**
 * The two primary paths, as large Base tiles. "Consult now" carries the copy
 * the old idle hero card held, so that card is gone rather than duplicated.
 */
const PRIMARY_TILES = [
  {
    title: "Consult now",
    description: "A PRC doctor is available within 5–15 minutes",
    href: CONSULT_NOW_HREF,
    icon: Video,
    illustration: "patient/consult-now",
    tone: "teal",
    emphasis: true,
  },
  {
    title: "Schedule",
    description: "Pick a doctor and a time",
    href: "/patient/booking/search",
    icon: CalendarClock,
    illustration: "patient/book-later",
    tone: "navy",
    emphasis: false,
  },
] as const;

/**
 * Secondary shortcuts: a 3-column grid, so at 360px each tile is ~104px wide
 * and every label fits on at most two lines instead of truncating. Hrefs are
 * unchanged from the 4×2 grid this replaces. `illustration` names wait on the
 * Base illustration set (docs/illustrations/BASE_MOBILE_PROMPTS.md); until
 * they are registered the tile shows its Lucide icon.
 */
const SERVICE_TILES: readonly {
  title: string;
  href: string;
  icon: typeof Video;
  tone: TileTone;
  illustration: string;
}[] = [
  {
    title: "Fit to Work",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=teleconsult",
    icon: BriefcaseMedical,
    tone: "navy",
    illustration: "services/fit-to-work",
  },
  {
    title: "Sick Leave",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=sick-leave",
    icon: FileText,
    tone: "coral",
    illustration: "services/sick-leave",
  },
  {
    title: "Prescription",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=teleconsult",
    icon: Pill,
    tone: "sun",
    illustration: "services/prescription",
  },
  {
    title: "Lab Review",
    href: "/patient/booking/createBooking?mode=on-demand&serviceRequested=teleconsult",
    icon: FlaskConical,
    tone: "lagoon",
    illustration: "services/lab-review",
  },
  {
    title: "Records",
    href: "/patient/health",
    icon: HeartPulse,
    tone: "coral",
    illustration: "services/records",
  },
  {
    title: "All services",
    href: "/patient/booking",
    icon: LayoutGrid,
    tone: "teal",
    illustration: "services/all-services",
  },
];

/**
 * Unified Patient Home (`/patient`), patient mobile layer (Base-structured,
 * CHANGELOG_UI_V5 2026-12-13).
 *
 * - The teal header with its mosaic band is the one signature moment left on
 *   the everyday app: a 56px search pill and a 48px bell.
 * - One slim emergency row, then a status card only when there is something
 *   live (a consult, a queue, an unfinished booking, an upcoming or just
 *   finished consult). Idle patients go straight to the shortcuts.
 * - Shortcuts as Base tiles: two large primary paths, then a 3-column grid.
 * - "For you" is a horizontal snap row on phones; the trust list is a plain
 *   list. Sections sit flat on the page; only floating layers cast shadows.
 * - Desktop (`lg+`) keeps its two-column layout.
 *
 * Data, queries, hrefs and search behaviour are unchanged.
 */
export function PatientHome() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const searchPanelRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const isPhone = useIsBreakpoint("max", 1024);

  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent | TouchEvent) {
      const target = event.target as Node;
      if (searchPanelRef.current?.contains(target)) return;
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(target)
      ) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = searchQuery.trim();
    if (!trimmed) return;
    setIsSearchOpen(false);
    searchInputRef.current?.blur();
    router.push(`/patient/booking/search?name=${encodeURIComponent(trimmed)}`);
  };

  const filteredSymptoms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return QUICK_SYMPTOMS;
    return QUICK_SYMPTOMS.filter(
      (s) =>
        s.label.toLowerCase().includes(q) || s.query.toLowerCase().includes(q),
    );
  }, [searchQuery]);

  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ["patient-home-bookings", idToken],
    queryFn: () => fetchBookingPage(idToken ?? "", undefined, 20),
    enabled: !!idToken,
    staleTime: 1000 * 5,
    refetchInterval: 1000 * 15,
    refetchIntervalInBackground: true,
    refetchOnMount: "always",
    retry: false,
    throwOnError: false,
  });

  // Read after mount: localStorage does not exist on the server, and reading
  // it during render made the server HTML (idle) and the first client render
  // (a cached live consult) disagree, which threw a hydration error.
  const [cachedActive, setCachedActive] = useState<ReturnType<typeof getActiveConsultation>>(null);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of browser-only storage
    setCachedActive(getActiveConsultation());
  }, []);
  const bookings = useMemo(() => {
    const list = data?.bookings ?? [];
    if (list.length === 0 && cachedActive?.bookingId) {
      const mock: BookingListItem = {
        bookingId: cachedActive.bookingId,
        status: cachedActive.status || (cachedActive.stage === "room" ? "in_progress" : "confirmed"),
        serviceType: cachedActive.serviceType || "teleconsult",
        updatedAt: new Date(cachedActive.updatedAt).toISOString(),
      };
      return [mock];
    }
    return list;
  }, [data?.bookings, cachedActive]);

  const derivation = useMemo(
    () => derivePatientHomeState(bookings),
    [bookings],
  );
  const playHomeReveal = usePlayOnce("patient-home:entrance");
  const reveal = (index: number) =>
    playHomeReveal
      ? { className: "animate-m-rise", style: { animationDelay: `${computeStaggerDelayMs(index, 35)}ms` } }
      : { className: "", style: undefined };

  // Phones get a full-screen search panel (its own top bar, results filling
  // the screen); desktop keeps the anchored dropdown.
  const mobilePanelOpen = isSearchOpen && isPhone;

  const suggestions = (
    <SearchSuggestions
      query={searchQuery}
      filteredSymptoms={filteredSymptoms}
      onSubmit={() => handleSearchSubmit()}
      onClose={() => setIsSearchOpen(false)}
    />
  );

  return (
    <div
      data-slot="patient-home"
      className="flex w-full flex-1 flex-col justify-start"
    >
      {/* ----------------------------- 1. Top bar: search and notifications (signature teal band) */}
      <header
        data-slot="patient-home-topbar"
        className="relative z-50 m-0 w-full border-0 bg-(--teal-750) p-0 pt-[env(safe-area-inset-top,0px)] shadow-none dark:bg-(--surface-nav)"
      >
        {/* The brand weave moved here from the page background (2026-12-14). */}
        <span aria-hidden data-slot="header-weave" className="weave-header absolute inset-0" />
        <FolkMosaicBand variant="header" />
        <div className="relative z-10 w-full px-4 py-3 sm:px-6 md:px-8 lg:pr-8 lg:pl-[18rem]">
          <div
            ref={searchContainerRef}
            className="relative flex w-full items-center gap-2"
          >
            <form
              role="search"
              onSubmit={handleSearchSubmit}
              className="relative flex min-w-0 flex-1 items-center"
            >
              <Search
                className="pointer-events-none absolute left-4 size-5 text-(--text-muted)"
                aria-hidden
              />
              <input
                ref={searchInputRef}
                type="search"
                enterKeyHint="search"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!isSearchOpen) setIsSearchOpen(true);
                }}
                onFocus={() => setIsSearchOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setIsSearchOpen(false);
                    searchInputRef.current?.blur();
                  }
                }}
                placeholder="Search symptoms or doctors…"
                role="combobox"
                aria-expanded={isSearchOpen}
                aria-haspopup="listbox"
                aria-controls="patient-home-search-dropdown"
                className="h-(--m-target-lg) w-full rounded-(--radius-pill) border-0 bg-(--surface-card) pr-12 pl-12 m-body-md text-(--text-heading) placeholder:text-(--text-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-on-brand)"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search"
                  className="absolute right-1 flex size-12 items-center justify-center rounded-full text-(--text-muted) hover:text-(--text-heading)"
                >
                  <X className="size-5" aria-hidden />
                </button>
              ) : null}
            </form>

            <Link
              href="/patient/health"
              aria-label="View your notifications"
              onClick={() => setIsSearchOpen(false)}
              className="flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-on-brand) m-press hover:bg-(--teal-800) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--text-on-brand) dark:hover:bg-(--surface-raised)"
            >
              <Bell className="size-6" aria-hidden />
            </Link>

            {/* Desktop: anchored dropdown under the field. */}
            {isSearchOpen && !isPhone ? (
              <div
                id="patient-home-search-dropdown"
                data-slot="patient-home-search-dropdown"
                className="absolute top-full right-0 left-0 z-50 mt-2 flex max-h-[calc(100dvh-140px)] flex-col overflow-y-auto rounded-(--m-radius-lg) bg-(--surface-raised) p-2 shadow-(--shadow-lg) animate-m-fade dark:border dark:border-(--border-subtle)"
              >
                {suggestions}
              </div>
            ) : null}
          </div>
        </div>
      </header>

      {/* Desktop: dim the page behind the dropdown. */}
      {isSearchOpen && !isPhone ? (
        <div
          data-slot="patient-home-search-backdrop"
          className="fixed inset-0 z-40 bg-(--m-scrim) animate-m-fade"
          onClick={() => setIsSearchOpen(false)}
          aria-hidden="true"
        />
      ) : null}

      {/* Phones: full-screen search panel above the tab bar. */}
      {mobilePanelOpen && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={searchPanelRef}
              id="patient-home-search-dropdown"
              data-slot="patient-home-search-panel"
              role="dialog"
              aria-modal="true"
              aria-label="Search symptoms or doctors"
              className="fixed inset-0 z-[70] flex flex-col bg-(--surface-page) text-(--text-body) animate-m-fade"
            >
              <div className="flex items-center gap-1 px-1 pt-[calc(env(safe-area-inset-top,0px)+0.5rem)] pb-2">
                <button
                  type="button"
                  aria-label="Close search"
                  onClick={() => setIsSearchOpen(false)}
                  className="flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-heading) m-press"
                >
                  <ArrowLeft className="size-6" aria-hidden />
                </button>
                <form role="search" onSubmit={handleSearchSubmit} className="relative mr-3 flex min-w-0 flex-1 items-center">
                  <input
                    type="search"
                    autoFocus
                    enterKeyHint="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Escape") setIsSearchOpen(false);
                    }}
                    placeholder="Search symptoms or doctors…"
                    aria-label="Search symptoms or doctors"
                    className="h-12 w-full rounded-(--radius-pill) border border-(--border-default) bg-(--surface-card) pr-12 pl-4 m-body-md text-(--text-heading) placeholder:text-(--text-subtle) focus-visible:border-(--focus-ring) focus-visible:outline-none"
                  />
                  {searchQuery ? (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      aria-label="Clear search"
                      className="absolute right-0 flex size-12 items-center justify-center rounded-full text-(--text-muted)"
                    >
                      <X className="size-5" aria-hidden />
                    </button>
                  ) : null}
                </form>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-[calc(env(safe-area-inset-bottom,0px)+1rem)]">
                {suggestions}
              </div>
            </div>,
            document.body,
          )
        : null}

      {/* Main home content */}
      <div className={patientPageClass("wide", "min-h-full justify-start gap-6 pt-4")}>
        <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 lg:mx-0 lg:max-w-none">
          {/* --------------------------------------- 2. Emergency notice: one slim row */}
          <aside
            role="note"
            aria-label="Emergency notice"
            className="flex items-center justify-between gap-3 rounded-(--m-radius-md) bg-(--danger-bg) py-2 pr-2 pl-3 text-(--danger-fg)"
          >
            <p className="flex min-w-0 items-start gap-2.5 m-body-sm">
              <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
              <span>
                <strong className="font-semibold">Not for emergencies.</strong>{" "}
                If it&apos;s urgent, call 911 or go to a hospital right away.
              </span>
            </p>
            <a
              href="tel:911"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-1.5 rounded-(--radius-pill) bg-(--surface-card) px-4 m-label-sm text-(--danger-fg) m-press focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) dark:bg-(--surface-raised)"
            >
              <Phone className="size-4" aria-hidden />
              Call 911
            </a>
          </aside>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-8">
            {/* Main column: status + shortcuts */}
            <div className="flex flex-col gap-8 lg:col-span-8">
              {error ? (
                <HomeLoadError
                  error={error}
                  onRetry={() => void refetch()}
                  isFetching={isFetching}
                />
              ) : isLoading ? (
                <div data-slot="patient-home-loading" role="status" aria-label="Loading your consultations">
                  <CardSkeleton />
                </div>
              ) : derivation.state !== "IDLE" ? (
                <section
                  data-slot="patient-home-activity"
                  aria-label="Active consultation"
                  className="animate-m-fade"
                >
                  <LiveActivityCard derivation={derivation} bookings={bookings} />
                </section>
              ) : null}

              {/* --------------------------------------- 3. Shortcuts (Base tiles) */}
              <section
                data-slot="patient-home-services"
                aria-labelledby="patient-home-services-title"
                className="flex flex-col gap-3"
              >
                <SectionHeader id="patient-home-services-title" title="Services" className="min-h-0" />
                <div className="grid grid-cols-2 gap-3">
                  {PRIMARY_TILES.map((tile, idx) => {
                    const r = reveal(idx);
                    return (
                      <Tile
                        key={tile.title}
                        size="lg"
                        href={tile.href}
                        title={tile.title}
                        description={tile.description}
                        icon={tile.icon}
                        illustration={tile.illustration}
                        tone={tile.tone}
                        emphasis={tile.emphasis}
                        className={r.className}
                        style={r.style}
                      />
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-6 lg:grid-cols-6">
                  {SERVICE_TILES.map((tile, idx) => {
                    const r = reveal(idx + 2);
                    return (
                      <Tile
                        key={tile.title}
                        href={tile.href}
                        title={tile.title}
                        icon={tile.icon}
                        illustration={tile.illustration}
                        tone={tile.tone}
                        className={r.className}
                        style={r.style}
                      />
                    );
                  })}
                </div>
              </section>
            </div>

            {/* Side column: "For you" and assurance */}
            <div className="flex min-w-0 flex-col gap-8 lg:col-span-4">
              <section aria-labelledby="patient-home-for-you" className="flex min-w-0 flex-col gap-3">
                <SectionHeader id="patient-home-for-you" title="For you" className="min-h-0" />
                {/* Phones: a horizontal snap row that peeks the next card. Desktop: a stack. */}
                <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-1 [scrollbar-width:none] sm:-mx-6 sm:scroll-px-6 sm:px-6 md:-mx-8 md:px-8 lg:mx-0 lg:snap-none lg:flex-col lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden">
                  <Link
                    href="/patient/health?tab=medhub"
                    className="group flex w-[82%] shrink-0 snap-start items-start gap-3 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4 m-press hover:border-(--border-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) sm:w-80 lg:w-auto"
                  >
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--folk-lagoon-bg) p-1.5">
                      <Illustration name="patient/care-guide" size="xs" className="w-11" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="line-clamp-2 m-label-md text-(--text-heading)">
                        Drinking enough water and getting rest
                      </span>
                      <span className="m-body-sm text-(--text-muted)">2 min read · BayanHealth Clinical Team</span>
                    </span>
                    <ChevronRight className="mt-0.5 size-5 shrink-0 text-(--text-subtle)" aria-hidden />
                  </Link>

                  <Link
                    href="/patient/health?tab=medhub"
                    className="group flex w-[82%] shrink-0 snap-start items-start gap-3 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) p-4 m-press hover:border-(--border-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring) sm:w-80 lg:w-auto"
                  >
                    <span className="flex size-14 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--folk-sun-bg) text-(--folk-sun-fg)">
                      <BookOpen className="size-6" aria-hidden />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="m-label-md text-(--text-heading)">Need a guide?</span>
                      <span className="m-body-sm text-(--text-muted)">Learn how teleconsultation works</span>
                    </span>
                    <ChevronRight className="mt-0.5 size-5 shrink-0 text-(--text-subtle)" aria-hidden />
                  </Link>
                </div>
              </section>

              {/* Trust & clinical assurance: a plain list, not another card */}
              <section aria-labelledby="patient-home-guarantee" className="flex flex-col gap-3">
                <SectionHeader id="patient-home-guarantee" title="The BayanHealth guarantee" as="h2" className="min-h-0" />
                <ListGroup aria-labelledby="patient-home-guarantee">
                  <ListItem icon={CheckCircle2} iconTone="teal" label="100% PRC-licensed doctors" />
                  <ListItem icon={ShieldCheck} iconTone="lagoon" label="FDA-compliant e-prescriptions" />
                  <ListItem icon={CheckCircle2} iconTone="coral" label="Safe and private medical records" />
                </ListGroup>
              </section>

              {/* Below-the-fold non-obstructive partner card (never above clinical CTAs) */}
              <SponsoredPartnerCard slot="patient-home" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Search suggestions, shared by the desktop dropdown and the phone panel.
 * Same links and copy as before; rows are Base list rows (48px+).
 */
function SearchSuggestions({
  query,
  filteredSymptoms,
  onSubmit,
  onClose,
}: {
  query: string;
  filteredSymptoms: readonly { label: string; query: string }[];
  onSubmit: () => void;
  onClose: () => void;
}) {
  if (query.trim()) {
    return (
      <div className="flex flex-col gap-2 py-1">
        <ListGroup variant="flush" aria-label="Search actions">
          <ListItem
            onClick={onSubmit}
            icon={Search}
            iconTone="teal"
            chevron
            label={
              <span className="block truncate">
                Search doctors for: <span className="text-(--action-primary)">&ldquo;{query}&rdquo;</span>
              </span>
            }
          />
          <ListItem
            href={CONSULT_NOW_HREF}
            onClick={onClose}
            icon={Video}
            iconTone="teal"
            label="Consult now (on-demand)"
          />
        </ListGroup>
        <h3 className="px-4 pt-2 m-label-sm text-(--text-muted)">Related symptoms</h3>
        {filteredSymptoms.length > 0 ? (
          <ListGroup variant="flush" aria-label="Related symptoms">
            {filteredSymptoms.map(({ label, query: q }) => (
              <ListItem key={q} href={CONSULT_NOW_HREF} onClick={onClose} label={label} />
            ))}
          </ListGroup>
        ) : (
          <p className="px-4 py-3 m-body-sm text-(--text-muted)">No symptoms match &ldquo;{query}&rdquo;.</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1 py-1">
      <div className="flex flex-col gap-0.5 px-4 pt-2 pb-1">
        <h3 className="flex items-center gap-1.5 m-label-md text-(--text-heading)">
          <Stethoscope className="size-4 text-(--status-available-fg)" aria-hidden />
          Common symptoms
        </h3>
        <span className="m-body-sm text-(--text-muted)">Pick one before you consult</span>
      </div>
      <ListGroup variant="flush" aria-label="Common symptoms">
        {QUICK_SYMPTOMS.map(({ label, query: q }) => (
          <ListItem key={q} href={CONSULT_NOW_HREF} onClick={onClose} label={label} />
        ))}
      </ListGroup>
      <div className="mt-1 border-t border-(--border-subtle) pt-1">
        <ListItem
          href="/patient/booking/search"
          onClick={onClose}
          icon={Search}
          iconTone="teal"
          label="See all doctors"
          divider={false}
        />
      </div>
    </div>
  );
}

/** Status tag on a home status card: words and an icon, never colour alone. */
function StatusTag({ icon: Icon, children, tone = "teal" }: { icon: typeof Clock; children: React.ReactNode; tone?: "teal" | "attention" | "neutral" }) {
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-(--radius-pill) px-2.5 py-1 m-label-sm",
        tone === "teal" && "bg-(--surface-accent-soft) text-(--status-available-fg) dark:bg-(--folk-teal-bg)",
        tone === "attention" && "bg-(--attention-bg) text-(--attention-fg)",
        tone === "neutral" && "bg-(--surface-sunken) text-(--text-heading) dark:bg-(--surface-raised)",
      )}
    >
      <Icon className="size-4" aria-hidden />
      {children}
    </span>
  );
}

/**
 * Live Activity Card: the most relevant status for the patient right now.
 * Flat Base status card: a tag, a title, one line of body, one full-width
 * 56px action. Copy and hrefs are unchanged. Not rendered when idle.
 */
function LiveActivityCard({
  derivation,
}: {
  derivation: PatientHomeDerivation;
  bookings: BookingListItem[];
}) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);
  const active = derivation.activeBooking;
  const doctorId = active?.doctorId ?? "";

  const doctorQuery = useQuery({
    queryKey: ["doctor-public-profile", doctorId, idToken],
    queryFn: () => fetchDoctorPublicProfile(doctorId, idToken ?? ""),
    enabled: !!idToken && doctorId.length > 0,
    staleTime: 1000 * 60 * 10,
    retry: false,
    throwOnError: false,
  });

  const doctorName = doctorQuery.data?.fullName?.trim()
    ? formatDoctorName(doctorQuery.data.fullName)
    : "PRC Doctor";

  const card = "flex flex-col gap-3 rounded-(--m-radius-lg) border p-4 sm:p-5";
  const cta = "h-(--m-target-lg) w-full justify-center font-bold md:w-auto md:min-w-64 md:self-start";

  if (derivation.state === "LIVE_ROOM" && active) {
    return (
      <div
        data-slot="patient-home-hero"
        data-state="LIVE_ROOM"
        className={cn(card, "border-(--action-primary) bg-(--surface-accent-soft) dark:bg-(--folk-teal-bg)")}
      >
        <StatusTag icon={Video}>Live consultation · Your room is open</StatusTag>
        <div className="flex flex-col gap-1">
          <h3 className="m-heading-md text-(--text-heading)">Your consultation has started</h3>
          <p className="m-body-md text-(--text-body)">
            {doctorName} is waiting in the consultation room. Tap to go back now.
          </p>
        </div>
        <BrandLinkButton
          href={`/consultation/room/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight className="size-4" />}
          className={cta}
        >
          Back to your consultation
        </BrandLinkButton>
      </div>
    );
  }

  if (derivation.state === "ON_DEMAND_WAITING" && active) {
    const isDoctorAssigned = !!active.doctorId;
    const isRoomReady = active.status === "confirmed";

    return (
      <div
        data-slot="patient-home-hero"
        data-state="ON_DEMAND_WAITING"
        className={cn(card, "border-(--action-primary) bg-(--surface-accent-soft) dark:bg-(--folk-teal-bg)")}
      >
        <StatusTag icon={isRoomReady ? Video : Clock}>
          {isRoomReady ? "Room ready" : "In the queue"} ·{" "}
          {isDoctorAssigned ? `Assigned to ${doctorName}` : "Finding an available doctor…"}
        </StatusTag>
        <div className="flex flex-col gap-1">
          <h3 className="m-heading-md text-(--text-heading)">
            {isRoomReady
              ? "Your teleconsultation is open"
              : "Your teleconsultation request is active"}
          </h3>
          <p className="m-body-md text-(--text-body)">
            {isRoomReady
              ? `You can now join the waiting room to talk with ${doctorName}.`
              : "Please stay on the line. We'll connect you with the first available licensed doctor."}
          </p>
        </div>
        <BrandLinkButton
          href={`/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight className="size-4" />}
          className={cta}
        >
          {isRoomReady ? "Join waiting room" : "Back to consultation status"}
        </BrandLinkButton>
      </div>
    );
  }

  if (derivation.state === "UNFINISHED_INTAKE" && active) {
    return (
      <div
        data-slot="patient-home-hero"
        data-state="UNFINISHED_INTAKE"
        className={cn(card, "border-(--attention-border)/60 bg-(--attention-bg)")}
      >
        <StatusTag icon={Clock} tone="attention">Unfinished consultation</StatusTag>
        <div className="flex flex-col gap-1">
          <h3 className="m-heading-md text-(--text-heading)">We still need a few details</h3>
          <p className="m-body-md text-(--text-body)">
            You started a booking. Complete the intake form or payment hold to join the doctor&apos;s queue.
          </p>
        </div>
        <BrandLinkButton
          href={`/patient/booking/getBooking/${encodeURIComponent(active.bookingId)}`}
          size="md"
          iconRight={<ArrowRight className="size-4" />}
          className={cta}
        >
          Continue booking
        </BrandLinkButton>
      </div>
    );
  }

  if (derivation.state === "SCHEDULED" && active) {
    return (
      <div
        data-slot="patient-home-hero"
        data-state="SCHEDULED"
        className={cn(card, "border-(--border-subtle) bg-(--surface-card)")}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusTag icon={CalendarClock}>Upcoming consultation</StatusTag>
          <span className="m-label-sm text-(--status-available-fg)">Confirmed</span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="m-heading-sm text-(--text-heading)">{doctorName}</h3>
          <p className="m-body-md text-(--text-muted)">{formatConsultationDateTime(active.scheduledAt)}</p>
        </div>
        <p className="flex items-start gap-2 rounded-(--m-radius-md) bg-(--surface-sunken) p-3 m-body-sm text-(--text-body) dark:bg-(--surface-raised)">
          <Info className="mt-0.5 size-4 shrink-0 text-(--status-available-fg)" aria-hidden />
          <span>
            <strong className="font-semibold text-(--text-heading)">Reminder:</strong> Have photos of past prescriptions or lab results ready before the call starts.
          </span>
        </p>
        <BrandLinkButton
          href={`/patient/booking/getBooking/${active.bookingId}`}
          variant="outline"
          size="md"
          iconRight={<ChevronRight className="size-4" />}
          className="w-full justify-center md:w-auto md:self-start"
        >
          View
        </BrandLinkButton>
      </div>
    );
  }

  if (derivation.state === "POST_CONSULT" && active) {
    return (
      <div
        data-slot="patient-home-hero"
        data-state="POST_CONSULT"
        className={cn(card, "border-(--border-subtle) bg-(--surface-card)")}
      >
        <div className="flex items-center justify-between gap-2">
          <StatusTag icon={CheckCircle2}>Consultation finished</StatusTag>
          <span className="m-body-sm text-(--text-muted)">Recent</span>
        </div>
        <div className="flex flex-col gap-1">
          <h3 className="m-heading-sm text-(--text-heading)">Care summary from {doctorName}</h3>
          <p className="m-body-md text-(--text-muted)">
            You can now view or download your digital prescription and medical advice.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/patient/booking/createBooking?mode=on-demand"
            className="inline-flex min-h-12 shrink-0 items-center justify-center rounded-(--radius-pill) border border-(--border-default) px-5 m-label-md text-(--text-heading) m-press hover:border-(--border-strong) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
          >
            Book again
          </Link>
          <BrandLinkButton
            href="/patient/health?tab=records"
            size="md"
            className="flex-1 justify-center"
            iconRight={<ChevronRight className="size-4" />}
          >
            Open care kit
          </BrandLinkButton>
        </div>
      </div>
    );
  }

  return null;
}

/**
 * Home's error state: a visible message and a retry.
 */
function HomeLoadError({
  error,
  onRetry,
  isFetching,
}: {
  error: unknown;
  onRetry: () => void;
  isFetching: boolean;
}) {
  const message =
    error instanceof Error ? error.message : "Something went wrong";

  return (
    <section
      data-slot="patient-home-error"
      className="flex flex-col gap-3 rounded-(--m-radius-lg) border border-(--danger-border)/50 bg-(--danger-bg) p-4 md:p-5"
    >
      <div className="flex items-start gap-3">
        <AlertCircleIcon
          className="mt-0.5 size-5 shrink-0 text-(--danger-fg)"
          aria-hidden
        />
        <div className="min-w-0">
          <p className="m-label-md text-(--danger-fg)">
            We couldn&apos;t load your consultations
          </p>
          <p className="mt-0.5 m-body-sm text-(--danger-fg)">
            {message}
          </p>
        </div>
      </div>
      <Button
        variant="outline"
        size="touch"
        onClick={onRetry}
        disabled={isFetching}
        className="self-start"
      >
        {isFetching ? (
          <>
            <Spinner className="mr-2 size-4" />
            Retrying…
          </>
        ) : (
          "Try again"
        )}
      </Button>
    </section>
  );
}
