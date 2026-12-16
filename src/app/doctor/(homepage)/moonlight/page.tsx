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
    <section className="flex h-full w-full flex-col gap-5 px-1 pt-1 pb-6 sm:px-6 md:px-8">
      <div className="flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-(--m-radius-md) bg-(--surface-brand-soft) text-(--text-heading)">
          <Moon className="size-5" aria-hidden />
        </span>
        <div className="flex flex-col leading-tight">
          <h1 className="font-display m-heading-sm text-(--text-heading) lg:m-heading-md">Moonlight mode</h1>
          <p className="m-body-sm text-(--text-muted)">
            After-hours on-demand consultations waiting for a doctor.
          </p>
        </div>
      </div>

      <AsyncView fetcher={fetchMoonlightQueue}>
        {(shifts) =>
          shifts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) px-6 py-10 text-center text-(--text-muted)">
              <Illustration name="doctor/moonlight" size="md" />
              <p className="m-label-md font-bold text-(--text-heading)">No patients in the queue</p>
              <p className="max-w-sm m-body-sm">
                After-hours requests will appear here when Moonlight mode is
                active.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shifts.map((shift) => (
                <Card key={shift.id} className="rounded-(--m-radius-lg) border border-(--border-subtle)">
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
                  <CardContent className="flex items-center gap-1.5 m-caption font-normal text-(--text-muted)">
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
