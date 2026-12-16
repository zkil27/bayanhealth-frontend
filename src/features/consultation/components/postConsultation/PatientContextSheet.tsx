"use client";

import { useState, type ReactNode } from "react";
import { ClipboardList, History, MessageSquare } from "lucide-react";

import { ResponsiveSheet } from "@/components/ui/responsive-sheet";
import { Segmented } from "@/components/ui/segmented";
import { ListGroup, ListItem } from "@/components/ui/list-item";
import { cn } from "@/lib/utils";
import { defaultPatientTab, type PatientContextTab } from "./patientContext";
import type { ConversationStatus } from "./ConversationLink";

/**
 * One place for patient context on a phone (doctor Base pass, 2026-12-14).
 *
 * Replaces the header's separate Intake, History and Conversation pills,
 * which pushed the ER button off a 440px screen. Tabs: the intake, the
 * past medical history (same editable panel and props as before) and the
 * conversation. The conversation keeps its own popup and 3-minute follow-up
 * logic in `ConversationLink`; this tab only opens it.
 *
 * The sheet is a fixed 92dvh tall so switching tabs never resizes it.
 */
export function PatientContextSheet({
  open,
  onOpenChange,
  patientName,
  hasIntake,
  hasHistoryDraft,
  intake,
  history,
  conversation,
  onOpenConversation,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientName?: string;
  hasIntake: boolean;
  hasHistoryDraft: boolean;
  /** Rendered only while its tab is open. */
  intake: ReactNode;
  /** Omit when there is no booking (no chart to show). */
  history?: ReactNode;
  /** Omit when there is no booking. */
  conversation?: ConversationStatus;
  onOpenConversation?: () => void;
}) {
  const [tab, setTab] = useState<PatientContextTab>("intake");
  const [wasOpen, setWasOpen] = useState(false);
  // Pick the starting tab each time the sheet opens (state adjusted during render).
  if (open && !wasOpen) {
    setWasOpen(true);
    setTab(history ? defaultPatientTab(hasHistoryDraft, hasIntake) : "intake");
  } else if (!open && wasOpen) {
    setWasOpen(false);
  }

  const items = [
    { id: "intake" as const, label: "Intake", icon: <ClipboardList className="size-4 shrink-0" aria-hidden /> },
    ...(history
      ? [
          {
            id: "history" as const,
            label: "History",
            icon: (
              <span className="relative flex">
                <History className="size-4 shrink-0" aria-hidden />
                {hasHistoryDraft ? (
                  <span aria-hidden className="absolute -top-1 -right-1 size-2 rounded-full bg-(--attention-fg)" />
                ) : null}
              </span>
            ),
            srHint: hasHistoryDraft ? "(draft not saved)" : undefined,
          },
        ]
      : []),
    ...(onOpenConversation
      ? [{ id: "conversation" as const, label: "Chat", icon: <MessageSquare className="size-4 shrink-0" aria-hidden /> }]
      : []),
  ];

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title={patientName || "Patient"}
      description="Intake, past medical history and the conversation."
      className="h-[92dvh]"
    >
      <div data-slot="patient-context-sheet" className="flex min-h-full flex-col gap-4">
        <nav aria-label="Patient context" className="sticky top-0 z-10 -mx-4 bg-(--surface-card) px-4 pb-1">
          <Segmented items={items} value={tab} onSelect={setTab} current="page" dataAttribute="data-tab" />
        </nav>

        <div key={tab} className="animate-m-fade">
          {tab === "intake" ? intake : null}
          {tab === "history" ? history : null}
          {tab === "conversation" && onOpenConversation ? (
            <ListGroup aria-label="Conversation">
              <ListItem
                icon={MessageSquare}
                iconTone="lagoon"
                label="Open conversation"
                description={
                  conversation?.running
                    ? `Follow-up open · ${conversation.remaining} left`
                    : "Read the thread or start a 3-minute follow-up"
                }
                trailing={
                  conversation?.running ? (
                    <span
                      className={cn(
                        "rounded-(--m-radius-sm) px-2 py-0.5 m-caption tabular-nums",
                        conversation.ending
                          ? "bg-(--attention-bg) text-(--attention-fg)"
                          : "bg-(--surface-accent-soft) text-(--status-available-fg)",
                      )}
                    >
                      {conversation.remaining}
                    </span>
                  ) : undefined
                }
                chevron
                onClick={onOpenConversation}
              />
            </ListGroup>
          ) : null}
        </div>
      </div>
    </ResponsiveSheet>
  );
}
