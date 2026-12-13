"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Paperclip,
  SendHorizonal,
  Stethoscope,
  Video,
} from "lucide-react";

import { Spinner } from "@/components/ui/spinner";
import { useVisualViewportHeight } from "@/hooks/use-visual-viewport-height";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { toast } from "sonner";
import { MAX_CHAT_MESSAGE_LENGTH, isChatWritable } from "@/lib/chat";
import { safeReturnTo, withReturnTo } from "@/lib/safeReturnTo";
import { useAuthStore } from "@/stores/useAuthStore";
import { cn, initialsOf } from "@/lib/utils";
import { Avatar, IconBadge } from "@/features/patient/components/redesign/primitives";
import {
  useConsultationChat,
  type ChatTransport,
  type DisplayMessage,
} from "@/features/consultation/hooks/useConsultationChat";
import { fetchBookingDetail } from "@/features/booking/lib/api/bookingDetail";
import { fetchDoctorPublicProfile } from "@/features/booking/lib/api/doctors";
import {
  DOCTOR_RESOLVING_LABEL,
  assignedDoctorLabel,
} from "@/features/booking/lib/doctorLabels";

/**
 * `/patient/chat/{bookingId}` — the patient's conversation with the assigned
 * doctor (Figma V9).
 *
 * The transport is the existing, contract-backed {@link useConsultationChat}
 * (WebSocket via `/v1/ws-token`, HTTP fallback over
 * `/v1/bookings/{bookingId}/messages`); this component is the patient-facing
 * shell around it. `ConsultationChatPanel` stays as-is for the doctor-and-patient
 * consultation room — this is not a replacement for it, it is the door the
 * patient nav never had.
 *
 * Two deliberate departures from the design:
 *
 * - **The nav bar stays.** V9 is a full-bleed screen with no tab bar, but
 *   `PatientShell` exists precisely so the patient nav does not vanish mid-flow,
 *   and chat is now one of its five tabs. The back arrow returns to the
 *   conversation list, so both routes out are present.
 * - **No presence or typing indicator yet.** V9 shows "Online · typing…". An
 *   earlier version of this comment claimed neither was available; that was
 *   wrong. `GET /v1/bookings/{bookingId}/presence` and
 *   `POST /v1/bookings/{bookingId}/typing` both exist and both admit the patient
 *   (booking owner). They are session-keyed, though — both go through
 *   `requireLiveChatBookingContext`, so they answer only while the consultation
 *   is `in_progress`, and the pre-consult `confirmed` phase genuinely has no
 *   presence to report. Until they are wired, the header states the real
 *   connection status rather than asserting the doctor is watching the screen.
 */
export function PatientChatRoom({ bookingId }: { bookingId: string }) {
  const idToken = useAuthStore((s) => s.session?.idToken ?? null);

  const isDemo = bookingId === "demo" || bookingId === "preview";

  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId, idToken],
    queryFn: () => fetchBookingDetail(idToken ?? "", bookingId),
    enabled: !!idToken && !isDemo,
    staleTime: 1000 * 60,
    retry: false,
    throwOnError: false,
  });

  const doctorId = bookingQuery.data?.doctorId ?? "";
  const doctorQuery = useQuery({
    queryKey: ["doctor-public-profile", doctorId, idToken],
    queryFn: () => fetchDoctorPublicProfile(doctorId, idToken ?? ""),
    enabled: !!idToken && doctorId.length > 0 && !isDemo,
    staleTime: 1000 * 60 * 10,
    retry: false,
    throwOnError: false,
  });

  // Read-only once the booking is terminal (ADR-20260909-01): the backend
  // still allows the read on `completed`/`cancelled`, but never the write, so
  // the composer below is hidden rather than left to fail on submit.
  const bookingStatus = bookingQuery.data?.status;
  const isReadOnly = !isChatWritable(bookingStatus);

  const chat = useConsultationChat({
    bookingId,
    readOnly: isReadOnly,
    enabled: isDemo || !bookingQuery.isLoading,
  });

  // Seed the composer from a step-specific link (e.g. the Care Recovery
  // Roadmap's "Ask about this"), never sending on the patient's behalf. The
  // param is stripped immediately after so a refresh does not re-seed over
  // whatever the patient has since typed.
  const searchParams = useSearchParams();
  const router = useRouter();
  // Where the back arrow goes (clinical remarks Nov 16): the page that opened
  // this thread, e.g. the completed booking, instead of the chat list the
  // patient nav no longer shows.
  const returnTo = safeReturnTo(searchParams.get("returnTo"), "/patient/");
  // Size the room to the visual viewport so the composer stays above the on-screen keyboard.
  const viewportHeight = useVisualViewportHeight();
  const seededRef = useRef(false);
  useEffect(() => {
    if (seededRef.current) return;
    const draft = searchParams.get("draft");
    if (!draft) return;
    seededRef.current = true;
    chat.setInput(draft.slice(0, MAX_CHAT_MESSAGE_LENGTH));
    const base = `/patient/chat/${encodeURIComponent(bookingId)}`;
    // Keeps returnTo so the back arrow still works after the draft is stripped.
    router.replace(returnTo ? withReturnTo(base, returnTo) : base, {
      scroll: false,
    });
  }, [searchParams, chat, router, bookingId, returnTo]);

  useEffect(() => {
    if (chat.sendError) {
      toast.error(chat.sendError);
    }
  }, [chat.sendError]);

  const doctorName = doctorQuery.data?.fullName;
  const doctorLabel = doctorId
    ? doctorQuery.isPending
      ? DOCTOR_RESOLVING_LABEL
      : assignedDoctorLabel(doctorName, doctorId)
    : "Your doctor";
  const specialty = doctorQuery.data?.specialty;

  return (
    <section
      data-slot="patient-chat-room"
      /*
       * A bounded column rather than page flow: the message list scrolls inside
       * it while the header and composer stay put, which is what makes a chat
       * usable on a phone. The viewport subtraction clears the shell's own
       * chrome (breadcrumb on desktop, the floating nav bar on mobile).
       */
      style={{ height: viewportHeight ? `${viewportHeight}px` : "100dvh" }}
      className="mx-auto flex min-h-60 w-full max-w-lg flex-col px-4 pt-[env(safe-area-inset-top,0px)] md:max-w-3xl md:px-8 lg:mx-0 lg:max-w-[calc(48rem+18rem)] lg:pr-8 lg:pl-[18rem]"
    >
      <header className="flex min-h-(--m-topbar) shrink-0 items-center gap-2 py-1">
        <Link
          href={returnTo ?? "/patient/chat"}
          aria-label={returnTo ? "Back" : "Back to conversations"}
          className="-ml-3 flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-heading) m-press hover:bg-(--surface-warm) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          <ArrowLeft className="size-6" strokeWidth={2} aria-hidden />
        </Link>

        {doctorName ? (
          <Avatar size={40}>{initialsOf(doctorName)}</Avatar>
        ) : (
          <IconBadge tone="teal" className="size-10 rounded-(--radius-pill)">
            <Stethoscope />
          </IconBadge>
        )}

        <div className="min-w-0 flex-1">
          <p className="truncate m-label-md text-(--text-heading)">
            {doctorLabel}
          </p>
          {isReadOnly ? (
            <p className="mt-0.5 truncate m-body-sm text-(--text-muted)">
              History
            </p>
          ) : (
            <TransportLine transport={chat.transport} specialty={specialty} />
          )}
        </div>

        {/* The design's video control: the booking-keyed room is the same
            conversation in video form, so this is a switch, not a new call.
            Withheld once the conversation is read-only — the room this would
            switch to redirects straight back out for a completed booking, and
            offers nothing at all for a cancelled one. */}
        {isReadOnly ? null : (
          <Link
            href={`/consultation/room/${encodeURIComponent(bookingId)}`}
            aria-label="Switch to video consultation"
            title="Switch to video"
            className="flex size-12 shrink-0 items-center justify-center rounded-full text-(--text-heading) m-press hover:bg-(--surface-warm) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--focus-ring)"
          >
            <Video className="size-6" strokeWidth={1.75} aria-hidden />
          </Link>
        )}
      </header>

      {isReadOnly ? (
        <p
          data-slot="chat-read-only-banner"
          className="mb-3 shrink-0 rounded-(--m-radius-md) bg-(--surface-sunken) px-3.5 py-2.5 m-body-sm text-(--text-muted) dark:bg-(--surface-raised)"
        >
          <span className="font-bold text-(--text-heading)">
            {bookingStatus === "cancelled"
              ? "This booking was cancelled."
              : "This consultation has ended."}
          </span>{" "}
          You can read the conversation below, but it&apos;s closed to new
          messages.
        </p>
      ) : (
        <p className="mb-3 shrink-0 rounded-(--m-radius-md) bg-(--surface-accent-soft) px-3.5 py-2.5 m-body-sm text-(--status-available-fg) dark:bg-(--folk-teal-bg)">
          <span className="font-bold">Same doctor, same consultation.</span> You
          can switch to video at any time.
        </p>
      )}

      {bookingQuery.error ? (
        <Alert variant="destructive" className="mb-3 shrink-0">
          <AlertTitle>Couldn&apos;t load this consultation</AlertTitle>
          <AlertDescription>
            {bookingQuery.error instanceof Error
              ? bookingQuery.error.message
              : "Something went wrong."}
          </AlertDescription>
        </Alert>
      ) : null}

      <MessageList messages={chat.messages} isLoading={chat.isLoading} readOnly={isReadOnly} />

      {/*
        Read-only mode never surfaces `chat.sendError` — the composer that
        would produce it is not rendered — so this alert is only ever the
        real HTTP hydration failure `hydrateFromHttp` reports, in both modes.
      */}
      {chat.sendError ? (
        <span data-slot="chat-send-error" className="sr-only">
          {chat.sendError}
        </span>
      ) : null}

      {isReadOnly ? null : (
        <Composer
          input={chat.input}
          setInput={chat.setInput}
          send={chat.send}
          validationError={chat.validationError}
        />
      )}
    </section>
  );
}

/** The header's second line: the real transport state, never fake presence. */
function TransportLine({
  transport,
  specialty,
}: {
  transport: ChatTransport;
  specialty?: string;
}) {
  const label =
    transport === "ws"
      ? "Connected"
      : transport === "http"
        ? "Connected · no live updates"
        : "Connecting…";
  return (
    <p
      data-slot="chat-transport"
      data-transport={transport}
      className="mt-0.5 flex items-center gap-1.5 truncate m-body-sm text-(--text-muted)"
    >
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-full",
          transport === "ws"
            ? "bg-(--action-primary)"
            : transport === "http"
              ? "bg-(--status-soon-fg)"
              : "bg-(--border-default)",
        )}
      />
      <span className="truncate">
        {label}
        {specialty ? ` · ${specialty}` : ""}
      </span>
    </p>
  );
}

function MessageList({
  messages,
  isLoading,
  readOnly,
}: {
  messages: DisplayMessage[];
  isLoading: boolean;
  readOnly: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  if (isLoading && messages.length === 0) {
    return (
      <div
        data-slot="chat-loading"
        role="status"
        aria-live="polite"
        className="flex flex-1 items-center justify-center gap-2 m-body-sm text-(--text-muted)"
      >
        <Spinner className="size-4" />
        Loading conversation…
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div
        data-slot="chat-empty"
        className="flex flex-1 flex-col items-center justify-center gap-2 px-6 text-center m-body-md text-(--text-muted)"
      >
        <Illustration name="shared/no-conversations" size="sm" />
        <p>
          {readOnly
            ? "No messages were sent in this conversation."
            : "No messages yet. Send the first one — your doctor will see it here."}
        </p>
      </div>
    );
  }

  return (
    <ol
      data-slot="chat-messages"
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto py-1"
    >
      {messages.map((message) => (
        <li
          key={message.messageId}
          data-slot="chat-message"
          data-own={message.isOwn ? "true" : "false"}
          data-pending={message.pending ? "true" : "false"}
          className={cn(
            "max-w-[82%] rounded-(--m-radius-lg) px-3.5 py-2.5 m-body-md",
            message.isOwn
              ? "self-end bg-(--action-primary) text-(--action-primary-text)"
              : "self-start border border-(--border-subtle) bg-(--surface-card) text-(--text-body) shadow-(--shadow-xs)",
            message.pending && "opacity-70",
          )}
        >
          <span className="break-words whitespace-pre-wrap">
            {message.content}
          </span>
        </li>
      ))}
      <div ref={endRef} />
    </ol>
  );
}

function Composer({
  input,
  setInput,
  send,
  validationError,
}: {
  input: string;
  setInput: (value: string) => void;
  send: () => Promise<boolean>;
  validationError: string | null;
}) {
  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    await send();
  }

  return (
    <form onSubmit={onSubmit} className="shrink-0 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))]">
      <div className="flex items-end gap-2">
        {/*
          The design carries an attachment button. `messageType` is `text` only
          in the contract and chat has no upload endpoint (consultation media is
          a separate, consultation-scoped flow), so it is present and visibly
          disabled rather than wired to nothing.
        */}
        <button
          type="button"
          disabled
          aria-disabled="true"
          title="Attachments — coming soon"
          className="flex size-12 shrink-0 cursor-not-allowed items-center justify-center rounded-(--radius-pill) border border-(--border-subtle) bg-(--surface-card) text-(--text-subtle)"
        >
          <Paperclip className="size-5" aria-hidden />
        </button>

        <textarea
          data-slot="chat-input"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              void send();
            }
          }}
          rows={1}
          placeholder="Type a message…"
          aria-label="Message"
          aria-invalid={validationError ? true : undefined}
          className="max-h-32 min-h-12 flex-1 resize-none rounded-(--m-radius-lg) border border-(--border-default) bg-(--surface-card) px-4 py-3 m-body-md text-(--text-body) placeholder:text-(--text-subtle) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
        />

        <button
          type="submit"
          aria-label="Send message"
          className="flex size-12 shrink-0 items-center justify-center rounded-(--radius-pill) bg-(--action-primary) text-(--action-primary-text) shadow-(--shadow-btn-inset) transition-colors hover:bg-(--action-primary-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--focus-ring)"
        >
          <SendHorizonal className="size-5" aria-hidden />
        </button>
      </div>

      {validationError ? (
        <p
          data-slot="chat-length-error"
          role="alert"
          className="mt-1.5 m-body-sm text-(--danger-fg)"
        >
          {validationError}
        </p>
      ) : input.length > MAX_CHAT_MESSAGE_LENGTH * 0.8 ? (
        <p className="mt-1.5 text-right m-caption text-(--text-subtle)">
          {input.length}/{MAX_CHAT_MESSAGE_LENGTH}
        </p>
      ) : null}
    </form>
  );
}
