"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, Video } from "lucide-react";

import { cn } from "@/lib/utils";
import { DOCTOR_NAV, isNavItemActive } from "@/components/layout/nav-items";
import { useActiveEncounter } from "../hooks/useActiveEncounter";
import { useDoctorQueueSummary } from "../hooks/useDoctorQueueSummary";

/**
 * The doctor's mobile navigation, shown only below `lg` where the desktop rail
 * (`SidebarContent`) is hidden. Before this existed a doctor on a phone had no
 * navigation at all — whichever doctor screen they landed on, they were stuck
 * on it.
 *
 * Same rule as the patient `NavBar`: it renders {@link DOCTOR_NAV} directly, so
 * the destinations and their order never differ between breakpoints — only the
 * layout changes. "Soon" rows are dropped; an inert tab has no place in a
 * five-slot thumb bar.
 *
 * The Dashboard tab carries the same "Live queue" count the command bar shows
 * (`useDoctorQueueSummary().totalActive`, already polled for the dashboard), as
 * a solid count chip rather than a pulsing dot.
 *
 * Stacked above the bar, {@link LiveEncounterReturn} is the way back into a
 * consultation the doctor was pulled away from. It is deliberately omitted on
 * `/doctor` itself, where `ActiveEncounterCommandCenter` already anchors the
 * same encounter at the top of the page.
 *
 * The consult room and post-consult workspace live outside the
 * `doctor/(homepage)` layout, so this bar never covers those focused screens.
 */
export function DoctorMobileNav() {
  const pathname = usePathname() ?? "";
  const navItems = DOCTOR_NAV.filter((item) => !item.comingSoon);
  const { totalActive } = useDoctorQueueSummary();

  return (
    // `z-40`, one step under the dashboard's `z-50` sheets and dialogs, so an
    // open triage or accept sheet covers the bar rather than the bar hiding the
    // sheet's own action footer.
    <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom,0px)+0.75rem)] z-40 mx-auto flex max-w-md flex-col gap-2 pointer-events-none lg:hidden">
      {pathname !== "/doctor" ? <LiveEncounterReturn /> : null}
      <nav
        aria-label="Doctor navigation"
        data-slot="doctor-nav-pill"
        className="pointer-events-auto relative h-16 w-full"
      >
        {/* The visible surface lives on a child so Safari doesn't tint its toolbar from the fixed element. */}
        <span
          aria-hidden
          className="absolute inset-0 rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-raised) shadow-(--shadow-float)"
        />
        <div className="relative flex h-full items-center gap-1 p-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isNavItemActive(pathname, item.href);
            const count = item.href === "/doctor" ? totalActive : 0;

            return (
              <Link
                key={item.href}
                href={item.href}
                title={item.title}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "group/tab flex h-14 min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-(--radius-card) px-1 transition-colors duration-(--dur-fast)",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)",
                  active
                    ? "bg-(--surface-accent-soft) text-(--status-available-fg)"
                    : "text-(--text-muted) hover:bg-(--surface-canvas) hover:text-(--text-heading)",
                )}
              >
                <span className="relative flex items-center justify-center transition-[scale] duration-(--dur-fast) ease-(--ease-out) group-active/tab:scale-90 motion-reduce:group-active/tab:scale-100">
                  <Icon className="size-6 shrink-0" aria-hidden="true" />
                  {count > 0 ? (
                    <span
                      aria-hidden="true"
                      className="absolute -top-1.5 -right-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--action-primary) px-1 text-[12px] leading-none font-bold text-(--text-on-brand) tabular-nums ring-2 ring-(--surface-raised)"
                    >
                      {count > 9 ? "9+" : count}
                    </span>
                  ) : null}
                </span>
                <span
                  className={cn(
                    "max-w-full truncate text-[13px] leading-tight",
                    active ? "font-semibold" : "font-medium",
                  )}
                >
                  {item.title}
                  {count > 0 ? (
                    <span className="sr-only">
                      {`, ${count} ${count === 1 ? "patient" : "patients"} in queue`}
                    </span>
                  ) : null}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

/**
 * "In consult · Return" — a slim bar above the mobile nav while a patient is
 * in the room or an accepted on-demand patient is waiting to be started.
 *
 * Reads {@link useActiveEncounter}, the same derived value
 * `ActiveEncounterCommandCenter` renders, so the two can never name different
 * patients. Links to the room exactly as the command center does (including
 * the demo-room special case). `data-slot` is what the doctor layout keys its
 * extra bottom padding on.
 */
function LiveEncounterReturn() {
  const { item } = useActiveEncounter();
  if (!item) return null;

  const href =
    item.bookingId === "demo-active-encounter"
      ? "/consultation/room/demo"
      : `/consultation/room/${encodeURIComponent(item.bookingId)}`;

  return (
    <Link
      href={href}
      data-slot="live-encounter-return"
      className="pointer-events-auto flex h-14 items-center gap-3 rounded-(--radius-canvas) border border-(--border-subtle) bg-(--surface-brand) px-4 text-(--text-on-brand) shadow-(--shadow-float) transition-colors hover:bg-(--navy-800) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
    >
      <Video className="size-5 shrink-0 text-(--teal-300)" aria-hidden="true" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[12px] leading-tight font-semibold text-(--teal-300)">
          {item.isInProgress ? "In consult" : "Accepted · ready to start"}
        </span>
        <span className="truncate text-sm leading-tight font-bold">{item.name}</span>
      </span>
      <span className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-(--radius-control) bg-(--teal-300) px-3.5 text-[13px] font-semibold text-(--navy-900)">
        {item.isInProgress ? "Return" : "Open room"}
        <ArrowRight className="size-3.5" aria-hidden="true" />
      </span>
    </Link>
  );
}
