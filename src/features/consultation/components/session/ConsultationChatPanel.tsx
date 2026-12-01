"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { useEffect, useRef } from "react";
import { AlertCircleIcon, SendHorizonal, Wifi, WifiOff } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { MAX_CHAT_MESSAGE_LENGTH } from "@/lib/chat";

import {
  type DisplayMessage,
  useConsultationChat,
  type ChatDeps,
} from "../../hooks/useConsultationChat";

/**
 * Realtime consultation chat panel (Slice 6, task 12.4, Requirements 11.3–11.6).
 *
 * Renders the active conversation, an input gated by the 1–4096 character rule
 * (Requirements 11.4, 11.5), and a transport indicator showing whether the
 * realtime socket is in use or the HTTP fallback is active (Requirement 11.6).
 *
 * All transport behaviour lives in {@link useConsultationChat}; this component
 * is presentational. `deps` is a test seam forwarded to the hook.
 */
export function ConsultationChatPanel({
  bookingId,
  sessionId,
  deps,
  embedded = false,
  onFocusChange,
  placeholder = "Type a message to your doctor…",
  active = true,
  onIncomingMessage,
}: {
  bookingId: string;
  sessionId?: string;
  deps?: ChatDeps;
  /**
   * Drop the panel's own bordered card frame when a parent (the consultation
   * room's dual-pane companion suites) already provides one — otherwise the
   * chat rendered as a card inside a card.
   */
  embedded?: boolean;
  onFocusChange?: (focused: boolean) => void;
  /** Composer placeholder. Defaults to the patient's wording; the doctor's suite passes its own. */
  placeholder?: string;
  /**
   * Whether the panel is the visible tab. A parent that keeps the panel
   * mounted behind another tab passes `false`; the list scrolls to the newest
   * message when it comes back into view.
   */
  active?: boolean;
  /** A message from the other participant arrived after the first load, so a parent can show an unread badge. */
  onIncomingMessage?: (count: number) => void;
}) {
  const {
    messages,
    transport,
    input,
    setInput,
    send,
    validationError,
    sendError,
    isLoading,
  } = useConsultationChat({ bookingId, sessionId, deps });

  useEffect(() => {
    if (sendError) {
      toast.error(sendError);
    }
  }, [sendError]);

  useIncomingMessageAlerts(messages, isLoading, onIncomingMessage);

  return (
    <section
      data-slot="consultation-chat"
      data-transport={transport}
      className={
        embedded
          ? // No floor height when embedded: the room's right pane is ~300px
            // tall on a phone, and a 288px minimum pushed the composer out
            // through the pane's overflow-hidden. The message list shrinks
            // instead, so the composer is always reachable.
            "flex h-full min-h-0 flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-4"
          : "flex h-full min-h-72 flex-col gap-3 rounded-2xl border border-(--border-subtle) bg-(--surface-card) p-4"
      }
      aria-label="Consultation chat"
    >
      <header className="flex shrink-0 items-center justify-between gap-2">
        {embedded ? <span /> : <span className="text-base font-semibold text-(--text-heading)">Conversation</span>}
        <TransportBadge transport={transport} />
      </header>

      <MessageList messages={messages} isLoading={isLoading} active={active} />

      {sendError ? (
        <span data-slot="chat-send-error" className="sr-only">
          {sendError}
        </span>
      ) : null}

      <ChatComposer
        input={input}
        setInput={setInput}
        send={send}
        validationError={validationError}
        onFocusChange={onFocusChange}
        placeholder={placeholder}
      />
    </section>
  );
}

function TransportBadge({
  transport,
}: {
  transport: "connecting" | "ws" | "http";
}) {
  if (transport === "ws") {
    return (
      <span
        data-slot="chat-transport"
        data-tone="success"
        className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-(--surface-nav-accent)/40 bg-(--safe-bg) px-2.5 text-[13px] font-medium text-(--safe-fg)"
      >
        <Wifi className="h-3.5 w-3.5" />
        Realtime
      </span>
    );
  }
  if (transport === "http") {
    return (
      <span
        data-slot="chat-transport"
        data-tone="warning"
        className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-(--attention-border)/40 bg-(--attention-bg) px-2.5 text-[13px] font-medium text-(--attention-fg)"
      >
        <WifiOff className="h-3.5 w-3.5" />
        Offline mode
      </span>
    );
  }
  return (
    <span
      data-slot="chat-transport"
      className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full border border-(--border-default) bg-(--surface-canvas) px-2.5 text-[13px] font-medium text-(--text-muted)"
    >
      <Spinner className="size-3.5" />
      Connecting…
    </span>
  );
}

/**
 * Reports each message from the other participant (after the first load) to
 * the parent, and while the browser tab is in the background prefixes the page
 * title with the unread count. Messages already in the conversation when it
 * first loads are not announced.
 */
function useIncomingMessageAlerts(
  messages: DisplayMessage[],
  isLoading: boolean,
  onIncomingMessage?: (count: number) => void,
) {
  const seenRef = useRef<Set<string> | null>(null);
  const onIncomingRef = useRef(onIncomingMessage);
  const hiddenUnreadRef = useRef(0);
  const baseTitleRef = useRef<string | null>(null);

  useEffect(() => {
    onIncomingRef.current = onIncomingMessage;
  }, [onIncomingMessage]);

  useEffect(() => {
    const restoreTitle = () => {
      if (baseTitleRef.current !== null) document.title = baseTitleRef.current;
      baseTitleRef.current = null;
      hiddenUnreadRef.current = 0;
    };
    const onVisibility = () => {
      if (!document.hidden) restoreTitle();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      restoreTitle();
    };
  }, []);

  useEffect(() => {
    if (seenRef.current === null) {
      if (isLoading) return;
      seenRef.current = new Set(messages.map((m) => m.messageId));
      return;
    }
    const seen = seenRef.current;
    let incoming = 0;
    for (const m of messages) {
      if (seen.has(m.messageId)) continue;
      seen.add(m.messageId);
      if (!m.isOwn && !m.pending) incoming += 1;
    }
    if (incoming === 0) return;

    onIncomingRef.current?.(incoming);
    if (document.hidden) {
      if (baseTitleRef.current === null) baseTitleRef.current = document.title;
      hiddenUnreadRef.current += incoming;
      document.title = `(${hiddenUnreadRef.current}) New message · ${baseTitleRef.current}`;
    }
  }, [messages, isLoading]);
}

function MessageList({
  messages,
  isLoading,
  active,
}: {
  messages: DisplayMessage[];
  isLoading: boolean;
  active: boolean;
}) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (active) endRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length, active]);

  if (isLoading && messages.length === 0) {
    return (
      <div
        data-slot="chat-loading"
        className="flex min-h-0 flex-1 items-center justify-center gap-2 text-base text-(--text-muted)"
        role="status"
        aria-live="polite"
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
        className="flex min-h-0 flex-1 flex-col items-center justify-center gap-2 text-base text-(--text-muted)"
      >
        <Illustration name="shared/no-conversations" size="sm" />
        <p>No messages yet. Say hello to start the consultation.</p>
      </div>
    );
  }

  return (
    <ol
      data-slot="chat-messages"
      className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto"
    >
      {messages.map((m) => (
        <li
          key={m.messageId}
          data-slot="chat-message"
          data-own={m.isOwn ? "true" : "false"}
          data-pending={m.pending ? "true" : "false"}
          className={
            m.isOwn
              ? "max-w-[85%] self-end rounded-2xl rounded-br-md bg-(--surface-nav) px-3.5 py-2.5 text-base leading-relaxed text-(--white)"
              : "max-w-[85%] self-start rounded-2xl rounded-bl-md border border-(--border-subtle) bg-(--surface-canvas) px-3.5 py-2.5 text-base leading-relaxed text-(--text-heading)"
          }
        >
          <span className="whitespace-pre-wrap break-words">{m.content}</span>
        </li>
      ))}
      <div ref={endRef} />
    </ol>
  );
}

function ChatComposer({
  input,
  setInput,
  send,
  validationError,
  onFocusChange,
  placeholder,
}: {
  input: string;
  setInput: (v: string) => void;
  send: () => Promise<boolean>;
  validationError: string | null;
  onFocusChange?: (focused: boolean) => void;
  placeholder: string;
}) {
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    await send();
    onFocusChange?.(false);
  }

  return (
    <form onSubmit={onSubmit} className="flex shrink-0 flex-col gap-2">
      <div className="flex items-end gap-2.5">
        <Textarea
          data-slot="chat-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onFocus={() => onFocusChange?.(true)}
          onBlur={() => onFocusChange?.(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void send().then(() => onFocusChange?.(false));
            }
          }}
          placeholder={placeholder}
          aria-label="Message to doctor"
          aria-invalid={validationError ? true : undefined}
          rows={2}
          className="min-h-12 flex-1 resize-none rounded-2xl border-(--border-default) bg-(--surface-card) text-base text-(--text-heading) placeholder:text-(--text-muted) focus-visible:border-(--surface-nav-accent) focus-visible:ring-(--surface-nav-accent)/30"
        />
        <Button
          type="submit"
          size="icon"
          aria-label="Send message"
          className="size-12 shrink-0 rounded-2xl bg-(--action-primary) text-(--action-primary-text) hover:bg-(--action-primary-hover) shadow-sm"
        >
          <SendHorizonal className="h-5 w-5" />
        </Button>
      </div>
      {validationError ? (
        <p
          data-slot="chat-length-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {validationError}
        </p>
      ) : input.length > MAX_CHAT_MESSAGE_LENGTH * 0.8 ? (
        // Only near the limit, as in `PatientChatRoom`: a permanent "0/4096"
        // row cost the composer a line it could not spare on a phone.
        <p className="text-right text-sm text-(--text-muted)">
          {input.length}/{MAX_CHAT_MESSAGE_LENGTH}
        </p>
      ) : null}
    </form>
  );
}
