"use client";

import {
  Bell,
  CalendarClock,
  FileText,
  FlaskConical,
  HeartPulse,
  LayoutGrid,
  LogOut,
  Moon,
  Phone,
  Pill,
  Stethoscope,
  Video,
} from "lucide-react";

import { ButtonDock } from "@/components/ui/button-dock";
import { CardSkeleton, ListItemSkeleton } from "@/components/ui/skeleton";
import { ListGroup, ListItem, SectionHeader } from "@/components/ui/list-item";
import { MobileTopBar } from "@/components/ui/mobile-top-bar";
import { Tile } from "@/components/ui/tile";
import { Illustration, ILLUSTRATIONS, type IllustrationName } from "@/components/primitives/Illustration";
import { BrandCtaButton } from "@/features/booking/components/BrandUI";

const RAMP = [
  ["m-display", "Good morning, Maria"],
  ["m-heading-lg", "Book a consultation"],
  ["m-heading-md", "Your doctor is ready"],
  ["m-heading-sm", "Services"],
  ["m-label-lg", "Consult now"],
  ["m-label-md", "Personal details"],
  ["m-label-sm", "Sick leave"],
  ["m-body-lg", "A licensed doctor reviews what you shared before the call."],
  ["m-body-md", "A licensed doctor reviews what you shared before the call."],
  ["m-body-sm", "Updated 14 August 2026"],
  ["m-caption", "2 min read"],
] as const;

const RADII = ["--m-radius-sm", "--m-radius-md", "--m-radius-lg", "--m-radius-sheet", "--radius-pill"] as const;

/**
 * Dev-only specimen for the patient mobile layer. Lives inside the patient
 * look (page ground, gutters) without the shell, so it renders signed out.
 */
export function MobileBaseSpecimen() {
  return (
    <div className="bg-satin flex h-dvh flex-col overflow-hidden text-(--text-body)">
      <main className="min-h-0 flex-1 overflow-y-auto">
        <MobileTopBar
          title="Mobile layer"
          backHref="/redesign"
          shellOffset={false}
          action={
            <button
              type="button"
              aria-label="Notifications"
              className="flex size-12 items-center justify-center rounded-full text-(--text-heading) m-press hover:bg-(--surface-warm)"
            >
              <Bell className="size-6" aria-hidden />
            </button>
          }
        />

        <div className="mx-auto flex w-full max-w-lg flex-col gap-8 px-4 pb-8 sm:px-6">
          <section className="flex flex-col gap-3" aria-labelledby="ramp">
            <SectionHeader id="ramp" title="Type ramp" />
            <ul className="flex flex-col gap-3">
              {RAMP.map(([cls, sample]) => (
                <li key={cls} className="flex flex-col gap-0.5">
                  <span className="m-caption text-(--text-subtle)">{cls}</span>
                  <span className={`${cls} text-(--text-heading)`}>{sample}</span>
                </li>
              ))}
            </ul>
            <p className="m-body-md text-(--text-body)">
              Body text reads in <code className="font-mono">--text-body</code> (ink-800), not the inherited navy.
            </p>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="shape">
            <SectionHeader id="shape" title="Shape and elevation" />
            <div className="grid grid-cols-5 gap-2">
              {RADII.map((r) => (
                <div key={r} className="flex flex-col items-center gap-1.5">
                  <span
                    className="size-14 border border-(--border-default) bg-(--surface-card)"
                    style={{ borderRadius: `var(${r})` }}
                  />
                  <span className="m-caption text-center text-(--text-subtle)">{r.replace("--", "")}</span>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="flex h-20 items-center justify-center rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) m-label-sm">
                Flat
              </div>
              <div className="flex h-20 items-center justify-center rounded-(--m-radius-lg) bg-(--surface-raised) shadow-(--m-elev-float) m-label-sm">
                Float
              </div>
              <button
                type="button"
                className="flex h-20 items-center justify-center rounded-(--m-radius-lg) border border-(--border-subtle) bg-(--surface-card) m-label-sm m-press"
              >
                Press me
              </button>
            </div>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="tiles">
            <SectionHeader id="tiles" title="Tiles" action={{ label: "See all", href: "/redesign/mobile-base" }} />
            <div className="grid grid-cols-2 gap-3">
              <Tile
                size="lg"
                emphasis
                href="#"
                icon={Video}
                illustration="patient/consult-now"
                title="Consult now"
                description="A licensed doctor in minutes"
              />
              <Tile
                size="lg"
                href="#"
                icon={CalendarClock}
                illustration="patient/book-later"
                tone="navy"
                title="Schedule"
                description="Pick a doctor and a time"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <Tile href="#" icon={FileText} illustration="services/sick-leave" tone="coral" title="Sick Leave" />
              <Tile href="#" icon={Pill} illustration="services/prescription" tone="lagoon" title="Prescription" />
              <Tile href="#" icon={FlaskConical} tone="sun" title="Lab Review" />
              <Tile href="#" icon={HeartPulse} tone="teal" title="Records" />
              <Tile href="#" icon={Stethoscope} tone="navy" title="Fit to Work" />
              <Tile href="#" icon={LayoutGrid} tone="neutral" title="All services" />
            </div>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="lists">
            <SectionHeader id="lists" title="List rows" />
            <ListGroup aria-label="Settings">
              <ListItem icon={HeartPulse} iconTone="teal" label="Personal details" description="Name, birthday, contact" href="#" />
              <ListItem icon={Moon} label="Dark mode" trailing={<span>Off</span>} onClick={() => {}} />
              <ListItem icon={Phone} iconTone="danger" label="Emergency 911" href="tel:911" />
              <ListItem icon={LogOut} iconTone="danger" tone="danger" label="Sign out" onClick={() => {}} chevron={false} />
            </ListGroup>
            <p className="m-caption text-(--text-subtle)">density=&quot;compact&quot; (doctor desktop: 44/60px rows from lg)</p>
            <ListGroup density="compact" aria-label="Compact list">
              <ListItem icon={FileText} iconTone="teal" label="Prescription" trailing={<span>Needs review</span>} onClick={() => {}} selected />
              <ListItem icon={HeartPulse} label="Medical certificate" description="Signed · not released" onClick={() => {}} />
            </ListGroup>
            <ListGroup variant="flush" aria-label="Flush list" className="-mx-4 border-y border-(--border-subtle) bg-(--surface-card)">
              <ListItem label="Flush row without artwork" href="#" />
              <ListItem label="Second flush row" description="With a description line" href="#" />
            </ListGroup>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="loading">
            <SectionHeader id="loading" title="Loading" />
            <CardSkeleton />
            <div className="rounded-(--m-radius-md) border border-(--border-subtle) bg-(--surface-card)">
              <ListItemSkeleton />
              <ListItemSkeleton />
            </div>
          </section>

          <section className="flex flex-col gap-3" aria-labelledby="art">
            <SectionHeader id="art" title="Illustrations" />
            {/*
              Every registered illustration, patient and doctor, on the four
              grounds it must read on: cream page, white card, dark page, dark
              card. The dark swatches are `.dark` scopes, so they use the real
              dark tokens and the `dark:` variants (including any cream plate)
              whatever theme this page is in.
            */}
            <div className="grid grid-cols-4 gap-1 px-1 m-caption text-(--text-muted)" aria-hidden>
              <span>Cream page</span>
              <span>White card</span>
              <span>Dark page</span>
              <span>Dark card</span>
            </div>
            <div className="flex flex-col gap-3">
              {(Object.keys(ILLUSTRATIONS) as IllustrationName[]).map((name) => (
                <figure key={name} data-slot="illustration-swatches" className="m-0 flex flex-col gap-1">
                  <figcaption className="m-caption break-all text-(--text-muted)">{name}</figcaption>
                  <div className="grid grid-cols-4 gap-1">
                    <div className="flex items-center justify-center rounded-(--m-radius-md) bg-(--cream-100) p-2">
                      <Illustration name={name} size="xs" />
                    </div>
                    <div className="flex items-center justify-center rounded-(--m-radius-md) border border-(--border-subtle) bg-(--white) p-2">
                      <Illustration name={name} size="xs" />
                    </div>
                    <div className="dark flex items-center justify-center rounded-(--m-radius-md) bg-(--surface-page) p-2">
                      <Illustration name={name} size="xs" />
                    </div>
                    <div className="dark flex items-center justify-center rounded-(--m-radius-md) bg-(--surface-card) p-2">
                      <Illustration name={name} size="xs" />
                    </div>
                  </div>
                </figure>
              ))}
            </div>
          </section>

          {/* Long enough that the dock is seen sticking before it rests. */}
          <div aria-hidden className="h-40" />

          <ButtonDock summary={<><span>Teleconsult</span><span className="m-label-md text-(--text-heading)">Total shown here</span></>}>
            <BrandCtaButton size="lg" type="button">
              Confirm and join the queue
            </BrandCtaButton>
          </ButtonDock>
        </div>
      </main>
    </div>
  );
}
