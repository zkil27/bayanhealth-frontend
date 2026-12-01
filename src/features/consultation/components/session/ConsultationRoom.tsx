"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertCircleIcon,
  CheckCircle2,
  Clock,
  Hourglass,
  MessagesSquare,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { cn } from "@/lib/utils";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "sonner";
import { useIdToken, useUserId } from "@/stores/useAuthStore";

import { fetchBookingDetail } from "@/features/booking/lib/api/bookingDetail";
import { fetchDoctorPublicProfile } from "@/features/booking/lib/api/doctors";
import { fetchBookingIntake } from "@/features/doctor/lib/api/bookingIntake";
import { useStartConsultation } from "@/features/doctor/hooks/useStartConsultation";
import { ConsultationVideo } from "@/features/media/components/ConsultationVideo";
import { PatientCompanionSuite } from "@/components/consultation/PatientCompanionSuite";
import { DoctorClinicalCompanionSuite } from "@/components/consultation/DoctorClinicalCompanionSuite";
import { ConsultationRoomSkeleton } from "./ConsultationRoomSkeleton";
import { EmergencyCareCard } from "../emergency/EmergencyCareCard";
import { useClinicalNotes } from "@/features/consultation/components/postConsultation/ClinicalNotesCard";
import { formatDoctorName } from "@/lib/utils";

import {
  completeConsultation,
  fetchBookingConsultationState,
  type ConsultationSessionSummary,
} from "../../lib/api/consultSession";
import {
  setActiveConsultation,
  clearActiveConsultation,
} from "@/lib/patient/activeConsultationStorage";

/** Poll cadence while waiting for the other participant to start the session. */
const POLL_INTERVAL_MS = 4000;

/**
 * Booking-keyed consultation room (ADR-20260806-01).
 *
 * The one-time link is single-use by design: whoever opens it consumes it and
 * the session is created once. That left the second participant with no way in —
 * the only chat surface was keyed by the token, so the other party got a `409`
 * and there was nowhere to go. This room is keyed by `bookingId` instead and
 * reads the already-active session from `GET /v1/bookings/{bookingId}/state`, so
 * both the patient and the assigned doctor occupy the same conversation.
 *
 * It also carries the only "End consultation" control in the product. Nothing
 * else calls `POST /v1/bookings/{bookingId}/complete`, and that call is what
 * captures the payment, ends the canonical CDS session, and initializes the
 * Assessment the post-consult workspace needs — so without it a consultation
 * stays `in_progress` forever and the assessment-first pipeline is unreachable.
 */
export function ConsultationRoom({ bookingId }: { bookingId: string }) {
  const isDemo = bookingId === "demo" || bookingId === "preview" || bookingId.startsWith("demo");
  const idToken = useIdToken();
  const userId = useUserId();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [completionError, setCompletionError] = useState<string | null>(null);
  const [isChatFocused, setIsChatFocused] = useState(false);
  /**
   * "End consultation" is irreversible: `complete` captures payment, ends the
   * CDS session and moves the doctor into documentation. Both of its triggers
   * (the header button and the demo stage's end-call control) open this
   * confirmation instead of firing the mutation directly.
   */
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);

  const stateQuery = useQuery({
    queryKey: ["consultation-state", bookingId, idToken],
    queryFn: () => fetchBookingConsultationState(idToken ?? "", bookingId),
    enabled: !!idToken && !isDemo,
    // Keep polling until a session exists. A successful read is no longer terminal:
    // the pre-consult phase resolves with no session, and the room must notice when
    // the doctor starts the consultation so it can upgrade itself to realtime.
    refetchInterval: (query) => (query.state.data?.session ? false : POLL_INTERVAL_MS),
    retry: false,
  });

  // `<ConsultationVideo />` needs the booking's own status to gate its credential
  // requests (Requirement 20.6), so the room reads the booking too, not just
  // `/state`. Both participants reach the room through this component.
  const bookingQuery = useQuery({
    queryKey: ["booking", bookingId, idToken],
    queryFn: () => fetchBookingDetail(idToken ?? "", bookingId),
    enabled: !!idToken && !isDemo,
    staleTime: 1000 * 60 * 5,
    retry: false,
    throwOnError: false,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === "completed" || status === "cancelled" ? false : POLL_INTERVAL_MS;
    },
  });

  const demoData = useMemo(
    () => ({
      booking: {
        bookingId: bookingId || "demo",
        doctorId: userId ?? "demo-doc-01",
        status: "in_progress",
        serviceType: "general_consultation",
      },
      session: {
        consultationId: "demo",
        bookingId: bookingId || "demo",
        sessionId: "demo-session",
        status: "active",
        startedAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      },
    }),
    [userId, bookingId],
  );

  const [dismissedCompletionRedirect, setDismissedCompletionRedirect] = useState(false);

  /*
   * The doctor's own S and O, written during the call (pilot feedback 2026-11).
   * The hook lives here, not in the Notes tab, so End consultation can save
   * pending text before the call closes. Called before the early returns
   * below; it reads nothing until this viewer is the assigned doctor and the
   * consultation exists, because the endpoint is assigned-physician only.
   */
  const notesConsultationId = isDemo
    ? ""
    : (stateQuery.data?.session?.consultationId ?? bookingQuery.data?.consultationId ?? "");
  const isDoctorViewer = !isDemo && !!userId && stateQuery.data?.booking?.doctorId === userId;
  const notesIntakeQuery = useQuery({
    queryKey: ["booking-intake", bookingId, idToken],
    queryFn: () => fetchBookingIntake(idToken ?? "", bookingId),
    enabled: !!idToken && isDoctorViewer,
    staleTime: 1000 * 30,
    retry: false,
    throwOnError: false,
  });
  const notes = useClinicalNotes({
    consultationId: notesConsultationId,
    token: isDoctorViewer && notesConsultationId ? (idToken ?? "") : "",
    intake: notesIntakeQuery.data,
  });
  const notesAvailable = isDoctorViewer && !!notesConsultationId;
  /** Set when End consultation tried to save the notes first and could not. */
  const [notesBlockedEnd, setNotesBlockedEnd] = useState(false);
  const [savingBeforeEnd, setSavingBeforeEnd] = useState(false);

  // Synchronize active consultation session into client storage
  useEffect(() => {
    if (isDemo) return;
    const status = bookingQuery.data?.status;
    if (status === "completed" || status === "cancelled") {
      clearActiveConsultation(bookingId);
      return;
    }
    const hasSession = !!stateQuery.data?.session;
    setActiveConsultation({
      bookingId,
      status: status || (hasSession ? "in_progress" : "confirmed"),
      stage: hasSession ? "room" : "waiting_queue",
      startedAt: stateQuery.data?.session?.startedAt,
    });
  }, [bookingId, isDemo, bookingQuery.data?.status, stateQuery.data?.session]);

  // Protect against accidental back-swipes, back clicks, or tab closures during active live consults
  useEffect(() => {
    const isLive = !!stateQuery.data?.session || bookingQuery.data?.status === "in_progress";
    if (!isLive) return;

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [stateQuery.data?.session, bookingQuery.data?.status]);

  const complete = useMutation({
    mutationFn: () => completeConsultation(idToken ?? "", bookingId),
    onSuccess: () => {
      setCompletionError(null);
      setDismissedCompletionRedirect(true);
      clearActiveConsultation(bookingId);
      void queryClient.invalidateQueries({ queryKey: ["booking", bookingId] });
      void queryClient.invalidateQueries({ queryKey: ["doctor-intake-queue"] });
      void queryClient.invalidateQueries({ queryKey: ["patient-home-bookings"] });
      const consultationId = bookingQuery.data?.consultationId ?? stateQuery.data?.session?.consultationId;
      router.push(
        consultationId
          ? `/doctor/post-consultation/id?consultationId=${encodeURIComponent(consultationId)}&bookingId=${encodeURIComponent(bookingId)}`
          : "/doctor",
      );
    },
    onError: (err) => {
      const msg = err instanceof Error ? err.message : "Could not complete the consultation.";
      setCompletionError(msg);
      toast.error(msg);
    },
  });

  /**
   * Save the doctor's notes, then end. A failed save does not end the call:
   * the confirmation stays open and says so, and the doctor chooses to retry
   * or end anyway. Ending is never blocked, only made a deliberate choice.
   */
  const endAfterSavingNotes = async () => {
    if (notesAvailable && notes.dirty) {
      setSavingBeforeEnd(true);
      const ok = await notes.save();
      setSavingBeforeEnd(false);
      if (!ok) {
        setNotesBlockedEnd(true);
        return;
      }
    }
    setNotesBlockedEnd(false);
    setConfirmEndOpen(false);
    handleComplete();
  };

  const handleComplete = () => {
    if (isDemo) {
      router.push("/doctor/post-consultation/id?consultationId=demo&bookingId=demo");
      return;
    }
    complete.mutate();
  };

  if (stateQuery.isLoading && !isDemo) {
    return <ConsultationRoomSkeleton />;
  }

  if (stateQuery.error && !isDemo) {
    return (
      <CenteredRoomPanel>
        <div
          data-slot="consultation-room-error"
          className="flex flex-col items-center gap-3 rounded-xl border border-(--border-subtle) bg-(--surface-card) p-6 shadow-(--shadow-card)"
        >
          <Alert variant="destructive" className="max-w-md rounded-lg">
            <AlertCircleIcon className="h-4 w-4" />
            <AlertTitle>Couldn&apos;t open the consultation</AlertTitle>
            <AlertDescription>
              {stateQuery.error instanceof Error
                ? stateQuery.error.message
                : "Something went wrong"}
            </AlertDescription>
          </Alert>
          <Button variant="outline" size="sm" onClick={() => void stateQuery.refetch()}>
            Try again
          </Button>
        </div>
      </CenteredRoomPanel>
    );
  }

  if (bookingQuery.data?.status === "completed" && !dismissedCompletionRedirect && !isDemo) {
    return (
      <CenteredRoomPanel>
        <RedirectToBookingPanel bookingId={bookingId} />
      </CenteredRoomPanel>
    );
  }

  const consultationData = isDemo ? demoData : stateQuery.data;

  if (!consultationData) {
    return (
      <CenteredRoomPanel>
        <NotStartedPanel isFetching={stateQuery.isFetching} />
      </CenteredRoomPanel>
    );
  }

  const { booking, session } = consultationData;
  const isAssignedDoctor = isDemo || (!!userId && booking.doctorId === userId);

  return (
    <div
      data-slot="consultation-room"
      className="flex h-dvh max-h-dvh bg-(--surface-canvas) w-full flex-col gap-2 overflow-hidden p-2 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(0.5rem,env(safe-area-inset-bottom))] px-[max(0.5rem,env(safe-area-inset-left))] text-(--text-body) antialiased sm:p-2.5 md:gap-3 md:p-3.5 lg:gap-3 lg:p-4"
    >
      <header className="min-h-12 shrink-0 rounded-xl border border-(--border-subtle) bg-(--surface-card) px-3 py-2 shadow-(--shadow-card) md:min-h-14 md:px-5 md:py-2.5">
        {session ? (
          <InProgressHeader
            bookingId={bookingId}
            booking={booking}
            session={session}
            isAssignedDoctor={isAssignedDoctor}
            onComplete={() => setConfirmEndOpen(true)}
            completing={complete.isPending}
          />
        ) : (
          <PreConsultHeader bookingId={bookingId} booking={booking} isAssignedDoctor={isAssignedDoctor} />
        )}
      </header>

      {/*
        The doctor's "Send to ER" reaches the patient here as well as on the
        booking page: the room already polls the booking every 4s.
      */}
      {!isAssignedDoctor && bookingQuery.data?.emergencyAdvisedAt ? (
        <EmergencyCareCard
          className="shrink-0"
          title="Your doctor says: go to the emergency room now"
          description="Leave this call and go to the nearest emergency room, or call 911 if you can't get there safely."
          doctorNote={bookingQuery.data.emergencyNote}
        />
      ) : null}

      {completionError ? (
        <span data-slot="consultation-room-complete-error" className="sr-only">
          {completionError}
        </span>
      ) : null}

      {/*
        Dual-pane stage: video on the left, the right pane is role-aware. The
        assigned doctor gets `DoctorClinicalCompanionSuite` (intake reference +
        chat); the patient gets `PatientCompanionSuite`
        (their own intake summary + a next-steps roadmap + the same chat) —
        never the other's tooling. Both panes scroll internally so the room
        itself never grows past the viewport (`header`'s `shrink-0` above and
        this section's own `min-h-0` are what makes that possible).
      */}
      <main className="flex flex-col lg:flex-row min-h-0 flex-1 h-full w-full gap-2.5 md:gap-3.5 lg:gap-4 overflow-hidden">
        <div
          className={cn(
            "flex min-h-0 flex-col overflow-hidden rounded-xl border border-(--border-subtle) bg-(--surface-nav) lg:h-full lg:flex-[7] min-w-0 shrink-0 lg:shrink transition-[height] duration-300 motion-reduce:transition-none",
            isChatFocused ? "h-[74px] shrink-0" : "h-[38dvh] sm:h-[42dvh]",
          )}
        >
          {isDemo ? (
            <DemoVideoStage
              onEndCall={() => setConfirmEndOpen(true)}
              compact={isChatFocused}
              onExpand={() => setIsChatFocused(false)}
            />
          ) : (
            <ConsultationVideo
              bookingId={bookingId}
              bookingStatus={bookingQuery.data?.status}
              compact={isChatFocused}
              onExpand={() => setIsChatFocused(false)}
              onLeaveCall={
                !isAssignedDoctor
                  ? () => router.push(`/patient/booking/getBooking/${encodeURIComponent(bookingId)}`)
                  : undefined
              }
            />
          )}
        </div>

        {/*
          `sessionId`/`consultationId` are optional and absent pre-consult;
          every panel keys the conversation on `bookingId`, which every
          message carries in both phases, so one continuous thread spans the
          start of the consultation.
        */}
        <aside className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-(--border-subtle) bg-(--surface-card) shadow-(--shadow-card) lg:h-full lg:flex-[5] min-w-0">
          {isAssignedDoctor ? (
            // Below `lg` the doctor can hand the screen to the panel; the video
            // above collapses to its compact strip through the same
            // `isChatFocused` state the patient's chat focus already drives.
            <DoctorClinicalCompanionSuite
              bookingId={bookingId}
              sessionId={session?.sessionId}
              expanded={isChatFocused}
              onToggleExpanded={() => setIsChatFocused((prev) => !prev)}
              notes={notes}
              notesAvailable={notesAvailable}
              demo={isDemo}
            />
          ) : (
            <PatientCompanionSuite
              bookingId={bookingId}
              sessionId={session?.sessionId}
              doctorId={booking.doctorId}
              onChatFocusChange={setIsChatFocused}
            />
          )}
        </aside>
      </main>

      {isAssignedDoctor ? (
        <AlertDialog
          open={confirmEndOpen}
          onOpenChange={(open) => {
            setConfirmEndOpen(open);
            if (!open) setNotesBlockedEnd(false);
          }}
        >
          <AlertDialogContent data-slot="consultation-room-end-confirm">
            <AlertDialogHeader>
              <AlertDialogTitle>End this consultation?</AlertDialogTitle>
              <AlertDialogDescription>
                The call ends for you and your patient and the booking is marked complete.
                This can&apos;t be undone. Next, you&apos;ll write the assessment.
                {notesAvailable && !notesBlockedEnd ? " Your notes are saved first and carry over." : null}
              </AlertDialogDescription>
            </AlertDialogHeader>
            {notesBlockedEnd ? (
              <p
                role="alert"
                data-slot="consultation-room-end-notes-unsaved"
                className="rounded-lg border border-(--attention-border)/50 bg-(--attention-bg) px-3 py-2.5 text-sm font-medium text-(--attention-fg)"
              >
                Your notes didn&apos;t save. If you end now, the unsaved text is lost.
              </p>
            ) : null}
            <AlertDialogFooter>
              <AlertDialogCancel className="h-12 text-sm sm:h-9">Keep consulting</AlertDialogCancel>
              {notesBlockedEnd ? (
                <Button
                  type="button"
                  variant="outline"
                  className="h-12 text-sm sm:h-9"
                  disabled={savingBeforeEnd}
                  onClick={() => void endAfterSavingNotes()}
                >
                  {savingBeforeEnd ? <Spinner className="size-4" /> : null}
                  Try saving again
                </Button>
              ) : null}
              <AlertDialogAction
                className="h-12 bg-(--red-600) text-sm font-semibold text-(--white) hover:bg-(--red-700) sm:h-9"
                disabled={savingBeforeEnd}
                onClick={(event) => {
                  if (notesBlockedEnd) {
                    // The doctor has seen the warning and chose to end anyway.
                    setNotesBlockedEnd(false);
                    setConfirmEndOpen(false);
                    handleComplete();
                    return;
                  }
                  // Keep the dialog open while the notes save; it closes on success.
                  event.preventDefault();
                  void endAfterSavingNotes();
                }}
              >
                {savingBeforeEnd ? <Spinner className="size-4" /> : null}
                {notesBlockedEnd ? "End anyway" : "End consultation"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      ) : null}
    </div>
  );
}

/** Wraps the pre-room states (loading/error/waiting/completed) in the same
 * centered card layout the room used before it grew a dual-pane, full-viewport
 * stage — none of those states have a video/chat surface to give room to. */
function CenteredRoomPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col bg-(--surface-canvas)">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 pb-20 lg:pb-4">{children}</div>
    </div>
  );
}

/**
 * Identity strip shared by both header phases: a monogram for the *other*
 * participant, their real name where the caller's role is allowed to see it,
 * a status pill, and the booking reference.
 */
function RoomHeaderIdentity({
  bookingId,
  booking,
  isAssignedDoctor,
  live,
}: {
  bookingId: string;
  booking: { doctorId?: string };
  isAssignedDoctor: boolean;
  live: boolean;
}) {
  const isDemo = bookingId === "demo" || bookingId === "preview";
  const idToken = useIdToken();

  // Doctor viewer: the patient's name comes back on the same intake read the
  // Patient Intake tab uses (`patientName`, doctor/admin callers only).
  const intakeQuery = useQuery({
    queryKey: ["booking-intake", bookingId, idToken],
    queryFn: () => fetchBookingIntake(idToken ?? "", bookingId),
    enabled: !!idToken && isAssignedDoctor && !isDemo,
    staleTime: 1000 * 30,
    retry: false,
    throwOnError: false,
  });

  // Patient viewer: the doctor's public profile, same query key
  // `PatientCompanionSuite` already reads so this is one shared request.
  const doctorQuery = useQuery({
    queryKey: ["doctor-public-profile", booking.doctorId, idToken],
    queryFn: () => fetchDoctorPublicProfile(booking.doctorId ?? "", idToken ?? ""),
    enabled: !!idToken && !isAssignedDoctor && !!booking.doctorId && !isDemo,
    staleTime: 1000 * 60 * 10,
    retry: false,
    throwOnError: false,
  });

  const refLabel = isDemo ? "Ref DEMO01" : `Ref ${bookingId.slice(-6).toUpperCase()}`;
  const displayName = isDemo
    ? "Maria Santos (Demo Patient)"
    : isAssignedDoctor
      ? intakeQuery.data?.patientName
      : doctorQuery.data?.fullName
        ? formatDoctorName(doctorQuery.data.fullName)
        : undefined;
  const monogram = isAssignedDoctor ? "PT" : "DR";

  return (
    <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--surface-nav) text-xs font-bold text-(--white) sm:size-10">
        {monogram}
      </div>
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5 sm:flex-wrap sm:gap-2">
          <h1 className="max-w-40 truncate text-base font-bold text-(--text-heading) sm:max-w-none">{displayName ?? refLabel}</h1>
          {live ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-(--surface-nav-accent)/40 bg-(--safe-bg) px-2.5 py-0.5 text-[13px] font-semibold text-(--safe-fg)">
              <span className="size-1.5 rounded-full bg-(--surface-nav-accent)" />
              <span className="sm:hidden">Live</span>
              <span className="hidden sm:inline">Live Consultation</span>
            </span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-(--attention-border)/40 bg-(--attention-bg) px-2.5 py-0.5 text-[13px] font-semibold text-(--attention-fg)">
              <span className="sm:hidden">Waiting</span>
              <span className="hidden sm:inline">Before the consultation</span>
            </span>
          )}
        </div>
        <span className="hidden font-mono text-[13px] text-(--text-muted) sm:inline">{refLabel}</span>
      </div>
    </div>
  );
}

/** Encounter status, timer, and the end-of-call control once a session exists. */
function InProgressHeader({
  bookingId,
  booking,
  session,
  isAssignedDoctor,
  onComplete,
  completing,
}: {
  bookingId: string;
  booking: { doctorId?: string };
  session: ConsultationSessionSummary;
  isAssignedDoctor: boolean;
  onComplete: () => void;
  completing: boolean;
}) {
  return (
    <div className="flex min-w-0 flex-nowrap items-center justify-between gap-2 sm:flex-wrap sm:gap-3">
      <RoomHeaderIdentity
        bookingId={bookingId}
        booking={booking}
        isAssignedDoctor={isAssignedDoctor}
        live
      />

      <div className="flex items-center gap-3">
        {session.startedAt ? (
          <span className="hidden items-center gap-1.5 rounded-lg bg-(--surface-canvas) px-3 py-1.5 font-mono text-sm font-semibold text-(--text-body) tabular-nums sm:flex">
            <Clock aria-hidden className="size-4 text-(--text-muted)" />
            <CallDurationTimer startedAt={session.startedAt} />
          </span>
        ) : null}

        {isAssignedDoctor ? (
          <Button
            size="sm"
            onClick={onComplete}
            disabled={completing}
            className="h-11 bg-(--red-600) px-3.5 text-sm font-semibold text-(--white) hover:bg-(--red-700) sm:h-9 sm:px-3"
          >
            {completing ? (
              <>
                <Spinner className="mr-2 size-3" />
                Completing…
              </>
            ) : (
              <>
                <PhoneOff className="size-4" aria-hidden />
                <span className="sm:hidden">End consult</span>
                {/* Ending the call never releases a document; release happens after signing. */}
                <span className="hidden sm:inline">End Consultation</span>
              </>
            )}
          </Button>
        ) : (
          <Link href={`/patient/booking/getBooking/${encodeURIComponent(bookingId)}`}>
            <Button size="sm" variant="outline" className="h-11 rounded-(--radius-control-lg) px-4 text-base font-semibold sm:h-9 sm:rounded-(--radius-control) sm:text-sm">
              <span className="sm:hidden">Leave</span>
              <span className="hidden sm:inline">Leave call</span>
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}

/** Ticking `mm:ss` elapsed since `startedAt`, for the top bar's call timer. */
function CallDurationTimer({ startedAt }: { startedAt: string }) {
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const startMs = Date.parse(startedAt);
  const elapsedSec = Number.isFinite(startMs) ? Math.max(0, Math.floor((nowMs - startMs) / 1000)) : 0;
  const mm = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const ss = String(elapsedSec % 60).padStart(2, "0");

  return <span>{mm}:{ss}</span>;
}

/**
 * Room header before the consultation has been started.
 *
 * The room used to refuse this phase outright: `GET /state` answered `409` until the
 * booking was `in_progress`, so both participants saw "Consultation hasn't started
 * yet" with no way to speak. They had just been matched to each other and had no
 * channel at all (ADR-20260809-05).
 *
 * The chat below this header is live. What is *not* available yet is realtime
 * delivery, presence, and typing indicators, because those are keyed on a
 * consultation session that does not exist until the doctor starts — so messages
 * arrive on a short poll instead. That is stated rather than hidden, because a
 * participant who does not know they are on a delay reads a slow reply as being
 * ignored.
 *
 * The assigned doctor gets the Start control here as well as on their dashboard, so
 * a doctor who opened the room to answer a question does not have to navigate back
 * out to begin the consultation.
 */
function PreConsultHeader({
  bookingId,
  booking,
  isAssignedDoctor,
}: {
  bookingId: string;
  booking: { doctorId?: string };
  isAssignedDoctor: boolean;
}) {
  const startConsultation = useStartConsultation();

  return (
    <div data-slot="consultation-room-pre-consult" className="flex flex-col gap-1.5">
      <div className="flex min-w-0 flex-nowrap items-center justify-between gap-2 sm:flex-wrap sm:gap-3">
        <RoomHeaderIdentity
          bookingId={bookingId}
          booking={booking}
          isAssignedDoctor={isAssignedDoctor}
          live={false}
        />

        {isAssignedDoctor ? (
          <Button
            size="sm"
            onClick={() => void startConsultation.start(bookingId)}
            disabled={startConsultation.status === "starting"}
            variant="primary"
            className="h-11 px-3.5 font-semibold sm:h-9"
          >
            {startConsultation.status === "starting" ? (
              <>
                <Spinner className="mr-2 size-3" />
                Starting…
              </>
            ) : (
              "Start Consultation"
            )}
          </Button>
        ) : (
          <Link href={`/patient/booking/getBooking/${encodeURIComponent(bookingId)}`}>
            <Button size="sm" variant="outline" className="h-11 rounded-(--radius-control-lg) px-4 text-base font-semibold sm:h-9 sm:rounded-(--radius-control) sm:text-sm">
              <span className="sm:hidden">Leave</span>
              <span className="hidden sm:inline">Leave room</span>
            </Button>
          </Link>
        )}
      </div>

      <div className="hidden items-center gap-1.5 pl-13 text-sm text-(--text-muted) sm:flex">
        <MessagesSquare aria-hidden className="size-4 shrink-0" />
        {isAssignedDoctor
          ? "Chat is open. New messages appear within a few seconds."
          : "Chat is open. New messages appear within a few seconds."}
      </div>
    </div>
  );
}

/**
 * Sends the patient back to their booking page once the consultation is over.
 *
 * An actual navigation, not just a link, and fired once via an effect rather
 * than left for the patient to notice and click — this route has nothing left
 * to offer once the consultation has ended, and the whole point of this fix is
 * that the patient should not have to realize that on their own. The link is
 * still rendered underneath in case the redirect is blocked or the patient has
 * already navigated away from `router.push` (e.g. a back-forward cache
 * restore), so there is always a working control on screen.
 */
function RedirectToBookingPanel({ bookingId }: { bookingId: string }) {
  const router = useRouter();

  useEffect(() => {
    router.replace(`/patient/booking/getBooking/${encodeURIComponent(bookingId)}`);
  }, [bookingId, router]);

  return (
    <section
      data-slot="consultation-room-completed"
      className="flex flex-col items-center gap-3 rounded-xl border border-(--border-subtle) bg-(--surface-card) p-8 text-center shadow-(--shadow-card)"
    >
      <CheckCircle2 className="size-6 text-(--safe-fg)" />
      <div>
        <h2 className="text-lg font-semibold text-(--text-heading)">
          This consultation has ended
        </h2>
        <p className="mt-1 text-base text-(--text-muted)">
          Taking you back to your booking, where anything your doctor shares will
          appear.
        </p>
      </div>
      <Link href={`/patient/booking/getBooking/${encodeURIComponent(bookingId)}`}>
        <Button size="xl" variant="outline">
          Go to my booking
        </Button>
      </Link>
    </section>
  );
}

function NotStartedPanel({ isFetching }: { isFetching: boolean }) {
  return (
    <section
      data-slot="consultation-room-not-started"
      className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-(--border-default) bg-(--surface-card) p-8 text-center"
    >
      <Hourglass aria-hidden className="size-6 text-(--text-muted)" />
      <div>
        <h2 className="text-lg font-semibold text-(--text-heading)">
          Consultation hasn&apos;t started yet
        </h2>
        <p className="mt-1 text-base text-(--text-muted)">
          This page will open the conversation automatically once your doctor
          starts the consultation.
        </p>
      </div>
      {isFetching ? (
        <span className="flex items-center gap-1.5 text-sm text-(--text-muted)">
          <Spinner className="size-3" />
          Checking…
        </span>
      ) : null}
    </section>
  );
}

function DemoVideoStage({
  onEndCall,
  compact = false,
  onExpand,
}: {
  onEndCall: () => void;
  /** Mirrors `ConsultationVideo`'s compact strip, shown while the doctor's panel is expanded. */
  compact?: boolean;
  onExpand?: () => void;
}) {
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);

  // Same control language as `ConsultationVideo`: neutral when on, the
  // attention tone (icon + word) when muted or off, red only for ending.
  const stageControl =
    "h-11 gap-2 border border-(--white)/15 bg-(--white)/10 px-3 text-sm font-semibold text-(--white) hover:bg-(--white)/20 hover:text-(--white)";
  const stageControlOff =
    "border-(--attention-border)/60 bg-(--attention-bg) text-(--attention-fg) hover:bg-(--attention-bg)/90 hover:text-(--attention-fg)";

  if (compact) {
    return (
      <section
        data-slot="consultation-video-compact"
        className="flex h-full w-full items-center justify-between gap-2.5 bg-(--surface-nav) px-3.5 py-1.5 text-(--white)"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--white)/10 text-xs font-bold text-(--white)">
            MS
          </div>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-(--white)">Maria Santos</p>
            <p className="text-xs font-medium text-(--white)/75">Call continues · video minimized</p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <Button
            size="sm"
            type="button"
            onClick={() => setMicMuted((prev) => !prev)}
            aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
            className={cn(stageControl, "text-xs", micMuted && stageControlOff)}
          >
            {micMuted ? <MicOff className="size-3.5" /> : <Mic className="size-3.5" />}
            {micMuted ? "Unmute" : "Mute"}
          </Button>
          {onExpand ? (
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={onExpand}
              aria-label="Show video"
              className="size-11 border-(--white)/20 bg-(--white)/10 p-0 text-(--white) hover:bg-(--white)/20 hover:text-(--white)"
            >
              <Video className="size-4" />
            </Button>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-(--surface-nav) text-(--white)">
      {/* Top Bar / Room Status */}
      <div className="relative z-10 flex items-center justify-between p-3.5 sm:p-4">
        <div className="flex items-center gap-2 rounded-full border border-(--white)/10 bg-black/40 px-3 py-1 text-xs">
          <span className="size-2 rounded-full bg-(--surface-nav-accent)" aria-hidden />
          <span className="font-medium text-(--white)/90">
            Live Demo Session &bull; 720p HD
          </span>
        </div>
        <div className="rounded-full border border-(--white)/10 bg-black/40 px-2.5 py-1 font-mono text-xs text-(--white)/75 tabular-nums">
          00:14:22
        </div>
      </div>

      {/* Main Video Simulation (Patient Feed) */}
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="relative flex flex-col items-center">
          <div className="relative flex size-24 items-center justify-center rounded-full border border-(--surface-nav-accent)/40 bg-(--white)/5 sm:size-28">
            <span className="text-2xl font-bold text-(--teal-300) sm:text-3xl">
              MS
            </span>
            <span className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-full border-2 border-(--surface-nav) bg-(--surface-nav-accent)">
              <span className="size-2 rounded-full bg-(--white)" />
            </span>
          </div>
          <div className="mt-3.5 text-center">
            <p className="text-base font-semibold text-(--white)">Maria Santos</p>
            <p className="text-xs text-(--white)/75">Patient &bull; Makati City</p>
          </div>
        </div>
      </div>

      {/* Self-view Picture-in-Picture (Doctor Feed) */}
      <div className="relative z-10 m-3.5 flex items-end justify-between sm:m-4">
        {/* Hidden on phones, where the short stage would put this chip over the patient's name. */}
        <div className="hidden items-center gap-2 rounded-lg border border-(--white)/10 bg-black/40 px-3 py-1.5 sm:flex">
          <span className="text-xs font-medium text-(--white)/80">BayanHealth WebRTC Demo</span>
        </div>

        <div className="relative h-28 w-24 overflow-hidden rounded-lg border border-(--white)/20 bg-black/30 shadow-(--shadow-float) sm:h-32 sm:w-28">
          <div className="flex h-full w-full flex-col items-center justify-center p-2 text-center">
            {cameraOff ? (
              <VideoOff className="size-6 text-(--white)/50" />
            ) : (
              <>
                <div className="flex size-10 items-center justify-center rounded-full bg-(--white)/10 text-xs font-semibold text-(--white)">
                  DOC
                </div>
                <span className="mt-1.5 text-xs text-(--white)/75">You (Doctor)</span>
              </>
            )}
          </div>
          {micMuted ? (
            <div className="absolute top-1.5 right-1.5 rounded-full bg-(--attention-bg) p-1">
              <MicOff className="size-3 text-(--attention-fg)" aria-label="Your microphone is muted" />
            </div>
          ) : null}
        </div>
      </div>

      {/* Stage Bottom Controls Bar */}
      <div className="relative z-20 flex items-center justify-center gap-2.5 border-t border-(--white)/10 bg-black/30 p-3 sm:p-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => setMicMuted((prev) => !prev)}
          className={cn(stageControl, micMuted && stageControlOff)}
          aria-label={micMuted ? "Unmute microphone" : "Mute microphone"}
        >
          {micMuted ? <MicOff className="size-5" /> : <Mic className="size-5" />}
          <span className="max-sm:sr-only">{micMuted ? "Muted" : "Mic on"}</span>
        </Button>

        <Button
          type="button"
          variant="outline"
          onClick={() => setCameraOff((prev) => !prev)}
          className={cn(stageControl, cameraOff && stageControlOff)}
          aria-label={cameraOff ? "Turn on camera" : "Turn off camera"}
        >
          {cameraOff ? <VideoOff className="size-5" /> : <Video className="size-5" />}
          <span className="max-sm:sr-only">{cameraOff ? "Camera off" : "Camera on"}</span>
        </Button>

        {/* On phones the room header's "End consult" is the one end control; two stacked red buttons read as two different actions. */}
        <Button
          type="button"
          onClick={onEndCall}
          className="hidden h-11 items-center gap-2 bg-(--red-600) px-4 font-semibold text-(--white) hover:bg-(--red-700) sm:flex"
        >
          <PhoneOff className="size-4" />
          <span>End Consultation</span>
        </Button>
      </div>
    </div>
  );
}
