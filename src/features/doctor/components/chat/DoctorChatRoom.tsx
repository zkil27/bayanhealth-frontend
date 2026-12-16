"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Video } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { safeReturnTo } from "@/lib/safeReturnTo";
import { useIdToken } from "@/stores/useAuthStore";
import {
  useConsultationChat,
  type ChatTransport,
} from "@/features/consultation/hooks/useConsultationChat";
import { fetchBookingDetail } from "@/features/booking/lib/api/bookingDetail";
import {
  fetchConversationPage,
  type ConversationEntry,
} from "@/features/consultation/lib/api/conversations";
import { Composer, MessageList } from "./ChatParts";

/**
 * `/doctor/chat/{bookingId}` — the doctor's side of one conversation
 * (Task 9, mirrors `PatientChatRoom.tsx`).
 */
export function DoctorChatRoom({ bookingId }: { bookingId: string }) {
  const idToken = useIdToken();
  // Opened from a completed consultation (chart or history row): back returns
  // there, on every breakpoint, instead of to the chat list (remarks Nov 16).
  const returnTo = safeReturnTo(useSearchParams().get("returnTo"), "/doctor/");

  const isDemo = bookingId === "demo" || bookingId === "preview";

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId, idToken],
    queryFn: () => fetchBookingDetail(idToken ?? "", bookingId),
    enabled: !!idToken && !isDemo,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });

  // Cached conversations lookup to resolve patient display name
  const convQuery = useQuery({
    queryKey: ["doctor-conversations", idToken],
    queryFn: () => fetchConversationPage(idToken ?? "", undefined, 50),
    enabled: !!idToken,
    staleTime: 1000 * 30,
    retry: false,
    throwOnError: false,
  });

  const matchedConv: ConversationEntry | undefined = convQuery.data?.conversations?.find(
    (c) => c.booking.bookingId === bookingId,
  );

  const patientRef = shortRef(bookingId);
  const resolvedPatientName = matchedConv?.patientName;
  const displayName = resolvedPatientName ?? `Ref ${patientRef}`;
  const avatarInitials = resolvedPatientName
    ? resolvedPatientName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : patientRef.slice(0, 2);

  const bookingStatus = bookingQuery.data?.status;
  const isReadOnly = bookingStatus === "completed" || bookingStatus === "cancelled";
  const isLive = bookingStatus === "in_progress";

  const chat = useConsultationChat({
    bookingId,
    readOnly: isReadOnly,
    enabled: isDemo || !bookingQuery.isLoading,
  });

  useEffect(() => {
    if (chat.sendError) {
      toast.error(chat.sendError);
    }
  }, [chat.sendError]);

  return (
    <div
      data-slot="doctor-chat-room"
      className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-(--surface-sunken) dark:bg-(--surface-page)"
    >
      {/* Messages App Header */}
      <header className="flex min-h-16 shrink-0 items-center justify-between gap-2 border-b border-(--border-subtle) bg-(--surface-card) px-2 py-2 md:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href={returnTo ?? "/doctor/chat"}
            aria-label={returnTo ? "Back to consultation" : "Back to conversations"}
            className={cn(
              "flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-heading) m-press transition-colors hover:bg-(--surface-warm-soft) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring) lg:size-(--d-control)",
              !returnTo && "md:hidden",
            )}
          >
            <ArrowLeft className="size-5" strokeWidth={2} aria-hidden />
          </Link>

          <Avatar className="size-10 shrink-0 border border-(--border-subtle)">
            <AvatarFallback className="bg-(--surface-sunken) m-caption font-bold text-(--text-heading) dark:bg-(--surface-raised)">
              {avatarInitials}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate m-label-md font-bold text-(--text-heading)">
                {displayName}
              </h2>
              {resolvedPatientName ? (
                <span className="hidden shrink-0 rounded-(--m-radius-sm) bg-(--surface-sunken) px-1.5 py-0.5 font-mono m-caption font-normal text-(--text-muted) min-[400px]:inline dark:bg-(--surface-raised)">
                  {patientRef}
                </span>
              ) : null}
            </div>

            {isReadOnly ? (
              <p className="mt-0.5 truncate m-caption font-normal text-(--text-muted)">
                Consultation ended · read-only
              </p>
            ) : (
              <TransportLine transport={chat.transport} isLive={isLive} />
            )}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {isReadOnly ? (
            <Badge
              variant="outline"
              // Phones: the read-only banner directly below already says this, and the
              // badge was cutting the patient name short.
              className="hidden border-(--border-subtle) m-caption text-(--text-muted) sm:inline-flex"
            >
              Archived
            </Badge>
          ) : (
            <Link
              href={`/consultation/room/${encodeURIComponent(bookingId)}`}
              aria-label="Switch to video consultation"
              title="Switch to video consultation"
              className="flex h-12 min-w-12 items-center justify-center gap-1.5 rounded-full bg-(--action-primary) px-3.5 m-label-sm text-(--action-primary-text) shadow-(--shadow-btn-inset) transition-colors hover:bg-(--action-primary-hover) focus-visible:outline-2 focus-visible:outline-(--focus-ring) lg:h-(--d-control)"
            >
              <Video className="size-4" aria-hidden />
              <span className="hidden sm:inline">Join video</span>
            </Link>
          )}
        </div>
      </header>

      {/* Read-Only Status Banner */}
      {isReadOnly ? (
        <div
          data-slot="doctor-chat-read-only-banner"
          className="shrink-0 border-b border-(--border-subtle) bg-(--surface-card) px-4 py-2.5 m-body-sm text-(--text-muted)"
        >
          <span className="font-semibold text-(--text-heading)">
            {bookingStatus === "cancelled"
              ? "This booking was cancelled."
              : "This consultation has ended."}
          </span>{" "}
          This conversation is read-only and preserved for the clinical record.
        </div>
      ) : null}

      {/* Booking query error */}
      {bookingQuery.error ? (
        <div className="shrink-0 p-3">
          <Alert variant="destructive">
            <AlertTitle className="text-xs font-semibold">
              Couldn&apos;t load consultation details
            </AlertTitle>
            <AlertDescription className="text-xs">
              {bookingQuery.error instanceof Error
                ? bookingQuery.error.message
                : "Something went wrong."}
            </AlertDescription>
          </Alert>
        </div>
      ) : null}

      {/* Messages Canvas */}
      <MessageList
        messages={chat.messages}
        isLoading={chat.isLoading}
        readOnly={isReadOnly}
        patientInitials={avatarInitials}
      />

      {chat.sendError ? (
        <span data-slot="doctor-chat-send-error" className="sr-only">
          {chat.sendError}
        </span>
      ) : null}

      {/* Message Composer (Bottom Pinned) */}
      {isReadOnly ? null : (
        <div className="shrink-0 border-t border-(--border-subtle) bg-(--surface-card) px-3 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] md:p-3.5">
          <Composer
            input={chat.input}
            setInput={chat.setInput}
            send={chat.send}
            validationError={chat.validationError}
          />
        </div>
      )}
    </div>
  );
}

function TransportLine({
  transport,
  isLive,
}: {
  transport: ChatTransport;
  isLive: boolean;
}) {
  const statusLabel = isLive
    ? "Live consultation"
    : transport === "ws"
      ? "Connected"
      : transport === "http"
        ? "Connected · no live updates"
        : "Connecting…";

  return (
    <div
      data-slot="doctor-chat-transport"
      data-transport={transport}
      className="mt-0.5 flex items-center gap-1.5 truncate m-caption font-normal text-(--text-muted)"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-full",
          isLive
            ? "bg-(--status-available-fg)"
            : transport === "ws"
              ? "bg-primary"
              : transport === "http"
                ? "bg-(--status-soon-fg)"
                : "bg-border",
        )}
      />
      <span>{statusLabel}</span>
    </div>
  );
}

/** Last six characters of a booking id, uppercased — the platform's standing "no name" reference. */
function shortRef(bookingId: string): string {
  return bookingId.slice(-6).toUpperCase();
}
