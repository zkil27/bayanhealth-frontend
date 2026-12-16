"use client";

import { useParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { useVisualViewportHeight } from "@/hooks/use-visual-viewport-height";
import { DoctorChatSidebar } from "./DoctorChatSidebar";

interface DoctorChatShellProps {
  children: React.ReactNode;
}

export function DoctorChatShell({ children }: DoctorChatShellProps) {
  const params = useParams();
  const rawBookingId = params?.bookingId;
  const bookingId =
    typeof rawBookingId === "string"
      ? decodeURIComponent(rawBookingId)
      : Array.isArray(rawBookingId) && typeof rawBookingId[0] === "string"
        ? decodeURIComponent(rawBookingId[0])
        : undefined;

  // Base pass: sized to the visual viewport on phones, as the patient chat
  // room is, so the composer stays above the on-screen keyboard instead of
  // behind it. `100dvh` is the fallback before the first measurement.
  const viewportHeight = useVisualViewportHeight();

  return (
    <div
      data-slot="doctor-messages-app-shell"
      style={viewportHeight ? ({ "--chat-vh": `${viewportHeight}px` } as React.CSSProperties) : undefined}
      className="flex h-[calc(var(--chat-vh,100dvh)-5rem)] w-full min-h-0 flex-1 overflow-hidden rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) lg:h-full"
    >
      {/* Left Pane: Conversation Sidebar */}
      <aside
        data-slot="doctor-chat-sidebar-pane"
        className={cn(
          "flex flex-col border-r border-(--border-subtle) bg-(--surface-card)",
          bookingId
            ? "hidden md:flex md:w-80 lg:w-96 shrink-0"
            : "flex w-full md:w-80 lg:w-96 shrink-0",
        )}
      >
        <DoctorChatSidebar activeBookingId={bookingId} />
      </aside>

      {/* Right Pane: Conversation Content or Empty State */}
      <section
        data-slot="doctor-chat-main-pane"
        className={cn(
          "flex-1 min-w-0 flex flex-col h-full bg-(--surface-sunken) overflow-hidden dark:bg-(--surface-page)",
          bookingId ? "flex w-full" : "hidden md:flex",
        )}
      >
        {children}
      </section>
    </div>
  );
}
