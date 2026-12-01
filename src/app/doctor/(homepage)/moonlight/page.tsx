"use client";

import { Illustration } from "@/components/primitives/Illustration";
import { Moon, Clock, Stethoscope } from "lucide-react";

import { AsyncView } from "@/components/async-view";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface MoonlightShift {
  id: string;
  patientLabel: string;
  reason: string;
  waitingSince: string;
  mode: "Video" | "Chat" | "Audio";
}

/**
 * Fetches the after-hours patient queue from the backend.
 * Returns an empty array until the Moonlight backend endpoint is live —
 * the page renders an empty state rather than fake data.
 */
async function fetchMoonlightQueue(): Promise<MoonlightShift[]> {
  return [];
}

const MODE_VARIANT: Record<
  MoonlightShift["mode"],
  "default" | "secondary" | "outline"
> = {
  Video: "default",
  Chat: "secondary",
  Audio: "outline",
};

export default function Page() {
  return (
    <section className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-5 pb-6">
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-(--radius-widget) bg-(--surface-brand-soft) text-(--text-heading)">
          <Moon className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col leading-tight">
          <h1 className="text-2xl font-bold tracking-tight text-(--text-heading)">Moonlight Mode</h1>
          <p className="text-sm text-(--text-muted)">
            After-hours on-demand consultations waiting for a doctor.
          </p>
        </div>
      </div>

      <AsyncView fetcher={fetchMoonlightQueue}>
        {(shifts) =>
          shifts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-(--radius-card) border border-(--border-subtle) bg-(--surface-card) px-6 py-10 text-center text-(--text-muted) shadow-(--shadow-card)">
              <Illustration name="doctor/moonlight" size="md" />
              <p className="text-base font-semibold text-(--text-heading)">No patients in the queue</p>
              <p className="text-sm">
                After-hours requests will appear here when Moonlight mode is
                active.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shifts.map((shift) => (
                <Card key={shift.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-2">
                      <CardTitle className="text-base">
                        {shift.patientLabel}
                      </CardTitle>
                      <Badge variant={MODE_VARIANT[shift.mode]}>
                        {shift.mode}
                      </Badge>
                    </div>
                    <CardDescription className="flex items-center gap-1.5">
                      <Stethoscope className="h-3.5 w-3.5" />
                      {shift.reason}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    Waiting since {shift.waitingSince}
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        }
      </AsyncView>
    </section>
  );
}
