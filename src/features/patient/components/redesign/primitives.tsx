import type { ComponentProps, ReactNode } from "react";
import {
  BookUser,
  House,
  MessageSquareText,
  User,
  Video,
} from "lucide-react";

import { cn } from "@/lib/utils";

/**
 * Preview-only frames for the static `/redesign` mockup screens.
 *
 * The live primitives (buttons, cards, chips, tabs, badges…) moved to
 * `@/components/ui/brand` in the UI master overhaul (Phase 1, 2026-11-28) and
 * are re-exported below so the mockups keep compiling. Live code must import
 * from `@/components/ui/brand`, never from this folder.
 */
export {
  AccentRow,
  Avatar,
  BrandButton,
  BrandLinkButton,
  brandButtonClass,
  Card,
  cardHoverClass,
  Chip,
  IconBadge,
  MetricStat,
  SectionHeading,
  SectionLabel,
  SeeAllLink,
  SegmentedTabs,
  Wordmark,
} from "@/components/ui/brand";
export type { SegmentedTab } from "@/components/ui/brand";

/* ------------------------------------------------------------------ Screen -- */

/** The 360px device frame every mockup screen renders inside. */
export function Screen({
  className,
  children,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative flex w-[360px] shrink-0 flex-col overflow-hidden rounded-(--radius-card) border border-(--border-default) bg-(--surface-page) text-(--text-body)",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

/* ----------------------------------------------------------------- Toggle --- */

/** Read-only visual switch (the mockup screens are presentational). */
export function Toggle({ on = false }: { on?: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "relative inline-flex h-6 w-10 shrink-0 rounded-full transition-colors",
        on ? "bg-(--action-primary)" : "bg-(--border-default)",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 size-5 rounded-(--radius-pill) bg-(--surface-raised) shadow-(--shadow-xs) transition-all",
          on ? "left-[18px]" : "left-0.5",
        )}
      />
    </span>
  );
}

/* -------------------------------------------------------------- SheetShell -- */

/** Bottom-sheet frame for the mockup modals. */
export function SheetShell({
  tone = "default",
  className,
  children,
}: {
  tone?: "default" | "danger";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex w-[360px] shrink-0 flex-col rounded-t-(--radius-canvas) bg-(--surface-card) px-5 pt-2.5 pb-6 shadow-(--shadow-lg)",
        tone === "danger" && "border-t-4 border-(--danger-border)",
        className,
      )}
    >
      <span className="mx-auto h-[5px] w-11 rounded-full bg-(--border-default)" />
      {children}
    </div>
  );
}

/* --------------------------------------------------------------- BottomNav -- */

const NAV_ITEMS = [
  { id: "home", label: "Home", Icon: House },
  { id: "health", label: "Health", Icon: BookUser },
  { id: "book", label: "Book", Icon: Video },
  { id: "chat", label: "Chat", Icon: MessageSquareText },
  { id: "profile", label: "Profile", Icon: User },
] as const;

export type NavId = (typeof NAV_ITEMS)[number]["id"];

/** The mockup tab bar. */
export function BottomNav({ active }: { active: NavId }) {
  return (
    <nav className="absolute inset-x-4 bottom-4 flex h-16 items-center justify-between rounded-(--radius-card) bg-(--action-primary) px-3">
      {NAV_ITEMS.map(({ id, label, Icon }) =>
        id === active ? (
          <span
            key={id}
            aria-current="page"
            className="flex h-11 items-center gap-1.5 rounded-(--radius-pill) bg-(--surface-raised) px-4 text-[15px] font-bold text-(--text-heading)"
          >
            <Icon className="size-[21px]" />
            {label}
          </span>
        ) : (
          <span
            key={id}
            className="flex size-11 items-center justify-center rounded-(--radius-pill) text-(--text-on-brand)/90"
          >
            <Icon className="size-[22px]" />
          </span>
        ),
      )}
    </nav>
  );
}

/* -------------------------------------------------------------- SegTabs ----- */

/** Static segmented control for the mockup screens. */
export function SegTabs({
  tabs,
  active,
  className,
}: {
  tabs: string[];
  active: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex gap-1.5 rounded-(--radius-pill) bg-(--surface-warm) p-1.5",
        className,
      )}
    >
      {tabs.map((tab) => (
        <span
          key={tab}
          className={cn(
            "flex flex-1 items-center justify-center rounded-(--radius-pill) px-3 py-2 text-[15px] transition-colors",
            tab === active
              ? "bg-(--surface-card) font-bold text-(--text-heading) shadow-(--shadow-xs)"
              : "font-semibold text-(--text-muted)",
          )}
        >
          {tab}
        </span>
      ))}
    </div>
  );
}
