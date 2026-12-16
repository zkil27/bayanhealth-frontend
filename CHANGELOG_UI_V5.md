# BayanHealth UI/UX Changelog (V5)

All design, layout, styling, and UX modifications made in this fork must be logged here.
This document is the active single source of truth for the **upstream AI agent** that will synchronize and apply these UI improvements to the main repository. It supersedes [`CHANGELOG_UI_V4.md`](./CHANGELOG_UI_V4.md), [`CHANGELOG_UI_V3.md`](./CHANGELOG_UI_V3.md), [`CHANGELOG_UI_V2.md`](./CHANGELOG_UI_V2.md) and [`CHANGELOG_UI.md`](./CHANGELOG_UI.md).

> **Historical References**:
> - For UI changes logged between 2026-11-03 and 2026-11-23 (clinical pilot feedback, micro-interactions, post-consult follow-up), refer to [`CHANGELOG_UI_V4.md`](./CHANGELOG_UI_V4.md).
> - For 2026-10-01 to 2026-10-23, refer to [`CHANGELOG_UI_V3.md`](./CHANGELOG_UI_V3.md). For 2026-09-26 to 2026-10-01, refer to [`CHANGELOG_UI_V2.md`](./CHANGELOG_UI_V2.md). Earlier entries are in [`CHANGELOG_UI.md`](./CHANGELOG_UI.md).

V5 opens with the **patient chart**: a versioned "Past medical history" that the doctor builds at the first consultation and refers back to at every later one.

---

## Log Entries
### [2026-12-14] Brand weave as a woven trim on the main decision buttons
User request: bring the weave back without making it a background; the agent chose the main decision buttons.
- **Files Modified**:
  - `src/app/globals.css`: new `.weave-cta`. A `::before` layer masks `/background-pattern.svg` (360px tile) intersected with a horizontal gradient, so the weave shows only at the two ends of the pill and fades out by 28% in from each side. The label always sits on plain teal, keeping white-on-teal at 4.61:1. Slightly stronger on hover; hidden when disabled.
  - `src/styles/bayanhealth-tokens.css`: `--cta-weave-color` (white), `--cta-weave-opacity` 0.3, `--cta-weave-opacity-hover` 0.42.
  - Applied to the one primary decision per screen: `BrandCtaButton` (patient booking, intake, payment and confirmation flows), the "Start intake" button on `/patient/booking` (`BookingPathChooser`), the post-consult next-step bar's primary ("Write assessment", "Confirm assessment", "Go to documents" and the rest; outline actions excluded), and the document dock's "Review & sign" and "Hold to release" (`ArtifactCard`). Secondary, outline and small buttons stay plain.
- **Design Intent**: the weave marks the moment that matters (start, confirm, sign, release) instead of sitting behind every card. Hold to release keeps its fill progress above the weave.
- **Verified**: `tsc --noEmit` clean; all tests pass; ESLint 0 errors. Screenshots: `/patient/booking` at 390 light and dark and 1440, the post-consult Review bar at 390, Review & sign at 390, Hold to release at 390 dark.
---
### [2026-12-16] Landing FAQ photo: orientation fixed
The doctor-and-child photo beside the FAQ was showing on its side: the landing export had dropped the original's EXIF rotation flag.
- **Files Modified**:
  - `public/landing/consult-3.jpg` / `.webp` renamed to `consult-bedside.jpg` / `.webp` and re-exported upright from `public/branding/consult-3.JPG` (now 1200x1600, was 1200x900 sideways). Renamed so cached sideways copies are not served.
  - `src/components/blocks/landing/content.ts`: `FAQ_CONTENT.imageSrc` points at `/landing/consult-bedside.webp`.
  - `src/components/blocks/landing/FaqSection.tsx`: `imageClassName="object-[50%_30%]"` so the crop keeps the doctor's head in frame.
---
### [2026-12-14] Base illustrations, revision 2: a hint of Filipino identity
The 22 Base assets were redrawn by Antigravity from revision 2 of `docs/illustrations/BASE_MOBILE_PROMPTS.md` (Figma file `9EbqE1fI8vfElcVu0QUQtG`, page "Base mobile set (2026-12) · Filipino"; revision 1 kept on the original page for comparison). Same file names, sizes and dark-safety rules; each now carries one small Filipino motif.
- **Files Modified** (overwritten in `public/illustrations/`, 1–6 KB each): all six `services/*` icons, six `patient/*`, nine `doctor/*` and `shared/video-waiting`. `docs/illustrations/manifest.json` byte counts re-synced. No code changes.
- **Motifs**: banig weave (Fit to Work, Prescription, Records, no bookings, no articles, video waiting), capiz window (All services, Consult now, on-duty lamp), sampaguita (Sick Leave seal, Book later, care plan pending, all clear), eight-ray sun (day open, credential emblem), parol (Moonlight), rattan / bilao (Lab Review stand, no history, no documents), tropical leaf (finding a doctor), coffee cup (offline). Cream sampaguita petals sit on deep-teal silhouettes so they stay readable on the cream page.
- **Verified**: audit of all 22 files (`viewBox` equals artboard; no `<image>`, `<text>`, gradients, strokes or base64; tile icons under 12 KB); 27 test files / 571 tests pass, including `registry.test.ts`. Screenshots: the preview page at 390 (every asset on cream page, white card, dark page and dark card), patient home at 390 light and dark, doctor dashboard at 1440 dark.
---
### [2026-12-14] Brand weave moves from the page background to the green headers
User request: remove the woven pattern from the page background and put it on the green headers instead.
- **Files Modified**:
  - `src/app/globals.css`: `.bg-satin` is now the plain page ground (`--surface-page`), with no `::before` pattern layer (and no `body.bg-satin::before` fixed variant). New `.weave-header` utility: an `absolute inset-0` layer that masks `/background-pattern.svg` at 640px in `--header-weave-color` at `--header-weave-opacity`.
  - `src/styles/bayanhealth-tokens.css`: `--header-weave-color` / `--header-weave-opacity` (light: white at 0.14 over teal; dark: teal-300 at 0.22 over the nav teal). `--weave-color` / `--weave-opacity` stay defined but are no longer used.
  - `src/features/patient/components/homepage/PatientHome.tsx`: the weave layer under the patient home top bar (teal in light, nav teal in dark), beneath the existing folk-mosaic band.
  - `src/components/blocks/landing/HowItWorksSection.tsx`: the weave layer behind the landing page's green "Your care doesn't end at the consult." band (`relative isolate`, weave at `-z-10`).
- **Design Intent**: pages are a calm, plain cream (light) or near-black (dark), so cards and wells separate without texture behind them. The weave becomes a deliberate brand band on the green surfaces.
- **Verified**: `tsc --noEmit` clean; all tests pass; ESLint clean. Screenshots: patient home at 390 light and dark and 1440, doctor dashboard at 1440, landing at 1440 light and 390 dark.
---
### [2026-12-14] Woven pattern covers the whole scrolled page; Filipino-touch illustration brief
- **Files Modified**:
  - `src/features/patient/components/PatientShell.tsx`, `src/app/doctor/(homepage)/layout.tsx`: removed `bg-satin` from the scrolling `<main>`. On a scroll container the pattern layer (`.bg-satin::before`, `absolute inset-0`) is only one screen tall (measured: 900px on a 1530px page), so everything below the first screen showed plain cream. `<main>` is now transparent and the shell's own `bg-satin`, which fills the viewport, shows through at every scroll position. The pattern now stays still while content scrolls over it, as it already did on the body.
  - `docs/illustrations/BASE_MOBILE_PROMPTS.md`: revision 2 of the brief. Same 22 files, sizes and dark-safety rules, plus one small Filipino motif per asset (banig weave, capiz window, sampaguita, eight-ray sun, parol, bilao / rattan, tropical leaf, tasa ng kape), with a list of things to avoid (flags, maps, lettering, caricature, tourism imagery). Antigravity overwrites the same files, so no code change is needed when they land.
- **Verified**: `tsc --noEmit` clean; all tests pass; ESLint clean. Screenshots of fully scrolled pages: patient home at 416 light and dark, doctor history at 1440.
---
### [2026-12-14] Patient booking: path cards get a card surface
- **Target Route / Surface**: `/patient/booking` (Consult Now and Book for later cards).
- **Files Modified**: `src/features/booking/components/patient/BookingPathChooser.tsx` (`PathCard`).
- **Design Intent**: the two path cards had a border but no background, so the cream page and its woven pattern showed through and they blended into the page (most visibly on phones). Both now use `bg-(--surface-card)`: white in light mode, the dark card colour in dark mode, so the grey illustration wells inside read as wells. Consult Now keeps its emphasis through the teal border and the filled "Start intake" button; its translucent teal hover tint was dropped because it fought the white surface.
- **Verified**: `tsc --noEmit` clean; guard test passes; ESLint clean. Screenshots at 440 and 1440 light, 360 dark.
---
### [2026-12-14] Drafting hold: point at Confirm when "Check safety again" is not shown
- **Files Modified**: `src/features/consultation/lib/cdsCopy.ts`, `src/features/consultation/components/postConsultation/AssessmentFirstWorkspace.tsx`.
- **Design Intent**: The "Drafting is on hold" banner told the doctor to select "Check safety again" below, but that button only renders once the Assessment is confirmed. Before confirmation, Confirm assessment runs the same safety check itself, so the instruction pointed at a button that was not there. `lockReasonCopy()` now takes `{ assessmentConfirmed }`; for `clinical_input_changed` and `evaluation_failed` on an unconfirmed Assessment, the next step reads: Select "Confirm assessment" above. The safety check runs again against the latest intake when you confirm. Confirmed Assessments keep the existing copy and button. No logic or API change.
- **Verified**: `tsc --noEmit` clean.
---
### [2026-12-14] Dark-safe Base illustrations, custom service icons, and patient surfaces
22 new transparent SVGs from Figma (file `9EbqE1fI8vfElcVu0QUQtG`, page "Base mobile set (2026-12)", generated by Antigravity from `docs/illustrations/BASE_MOBILE_PROMPTS.md`). Every illustration now reads on both themes, so the cream dark-mode plate is gone. The patient app gets the same white-card / grey-well surfaces as the doctor side.
- **Files Added** (`public/illustrations/`): `services/{fit-to-work,sick-leave,prescription,lab-review,records,all-services}.svg`; `patient/{finding-doctor,consult-now,book-later,no-bookings,care-plan-pending,no-articles}.svg`; `doctor/{standby-on-duty,standby-offline,all-clear,day-open,moonlight,kyc-upload,kyc-under-review,no-history,no-documents}.svg`; `shared/video-waiting.svg`. All 1–5 KB; no strokes, gradients, text or raster.
- **Files Modified**:
  - `docs/illustrations/BASE_MOBILE_PROMPTS.md`: rewritten as the full brief (two master blocks, 22 prompts, the dark-safety rule, an acceptance checklist, the handoff).
  - `src/components/primitives/Illustration/registry.ts`: six `services/*` entries added; the 16 legacy entries switched from `webp` / `onDark: false` to `svg` / `onDark: true` (same proportions, so no layout shift).
  - `src/components/primitives/Illustration/Illustration.tsx`: removed the dark-mode cream plate (`dark:bg-(--cream-100)/90` with border and padding) that light-only art needed.
  - `src/components/primitives/Illustration/registry.test.ts`: every entry must be `svg` with `onDark: true`, and every SVG must have no `<image>`, `<text>`, gradient or base64 data. A light-only asset can no longer come back unnoticed.
  - `src/components/ui/tile.tsx`: registered small-tile art is 48px (was 44px). The six service tiles now show the custom icons with no tinted plate; the Lucide icon stays as the fallback for an unregistered name.
  - `src/app/redesign/mobile-base/MobileBaseSpecimen.tsx`: the illustrations section shows every registered asset, doctor ones included, on four grounds (cream page, white card, dark page, dark card; the dark two are `.dark` scopes).
  - `src/styles/bayanhealth-tokens.css` and `src/features/patient/components/PatientShell.tsx`: the light surface block now also switches on for `[data-surface="patient"]`, set on the patient shell. Cards are white and wells, hovers and chips are cool greys, so an expanded visit card in Health > Records no longer shows a cream panel matching the page. The cream page and pattern stay.
  - `docs/illustrations/manifest.json`: synced to the registry (paths, sizes, `onDark`, bytes).
- **Design Intent**: Base style, one file per asset for both themes. Outer silhouettes are mid-tones (teal, lagoon, gold, coral), so they read on `#f9f4dd`, `#ffffff`, `#0b1117` and `#161d26`; navy and cream appear only inside other shapes. Service icons keep each tile's colour family (navy/lagoon, coral, gold, lagoon, coral, teal), so services still differ by colour without a plate.
- **Not removed yet**: the 16 replaced `.webp` files in `public/illustrations/` are no longer referenced by code; they stay until the user approves deleting them.
- **Verified**: `tsc --noEmit` clean; 27 test files / 571 tests pass (registry: existence, size, dark-safe format, no raster/text/gradient); ESLint clean on the changed files. Screenshots: the preview page at 390 (all 28 assets on four grounds), patient home at 390 light and dark and 1440 light, Health > Records with an expanded visit in light and dark, doctor dashboard at 1440 dark.
---
### [2026-12-14] Doctor follow-ups: booking-request sheet, intake link, credential steps; patient dark-mode check
- **Files Added**: `src/features/doctor/components/kyc/kycSteps.ts`, `kycSteps.test.ts`.
- **Files Modified**: `homepage/BookingRequestContent.tsx`, `homepage/IssueIntakeLinkButton.tsx`, `kyc/DoctorKycView.tsx`, `src/styles/patient-mobile-guard.test.ts` (2 files added).
- **Design Intent**:
  - **Booking-request sheet body.** Two labelled list groups ("Booking request": service, time, reference; "Patient intake": status, chief complaint, red-flag tag) in place of two shadcn `Card`s with grey pill titles. The fixed-height `ScrollArea` (`h-72` plus `pb-25`) is removed: it scrolled inside the sheet's own scroll area, so the sheet had two scrollbars. `muted-foreground` / `bg-muted` became the `--text-*` / `--surface-*` tokens; the red-flag tag uses `--danger-*`.
  - **Issue intake link.** A 48px outline pill (`--d-control` on desktop). It was a second filled teal bar directly above the footer's "Confirm & send intake", so the sheet had two primaries. The "Intake link ready" card uses `--status-available-*`. Issue, retry and copy behaviour are unchanged.
  - **Credential steps (flow fix).** A three-step strip at the top of Credentials: Upload license, Submit for review, Admin approval. It reads "Changes needed" (with an alert icon on a red tint) when an admin rejects. `kycSteps()` derives it from the verification status and uploaded documents the page already reads, so it cannot disagree with `canSubmit`. Each step states its state in screen-reader text and with an icon, never by colour alone; the current step carries `aria-current="step"`. Upload and submit stay where they were; no new state.
  - Remaining `rounded-[14px]` radii on the KYC page became `--m-radius-md`.
- **Patient dark mode check** (after the whole-app dark change): home (390, 360 with a live consult, 1440 with an upcoming consult), health, profile and booking. Headings are the cool near-white, panels are neutral slate, and gold stays only on "Soon" tags and icon plates. No changes needed.
- **Verified**: `tsc --noEmit` clean; 27 test files / 475 tests pass; ESLint 0 errors on the changed files (3 unused `Alert` imports in `IssueIntakeLinkButton.tsx` were already unused at HEAD). Screenshots: booking-request sheet at 390 and 1440; Credentials at 390 light and 360 dark (draft) and 1440 (approved).
---
### [2026-12-14] Doctor side: closing the unverified states
The two states the summary entry listed as unseen were rendered with fuller screenshot mocks (a confirmed assessment with signed and released documents; an intake with `sections.purpose`). Both work, and the checks found two small issues, fixed here.
- **Files Added**: `postConsultation/documentStatus.test.ts`.
- **Files Modified**:
  - `postConsultation/documentStatus.ts`: `provenanceLabel` no longer says "double-check before signing" on a signed or released document. It now reads "AI draft, signed by you" (or "AI draft, edited and signed by you"). Unsigned drafts keep the instruction.
  - `homepage/DoctorDashboardDrawer.tsx`, `homepage/DoctorPatientQueue.tsx` (`ViewIntakeDrawer`), `schedule/DoctorScheduleView.tsx` (day drawer): `group-data-[swipe-axis=y]/drawer-popup:text-left` on the header. The drawer primitive centres header text on a vertical sheet, which put the patient name off-centre next to a left-aligned avatar.
- **Seen working**: Hold to release in the open-document dock on phones (390 light, 360 dark) and desktop (1440, "Hold to release to patient" as the single primary, Preview & print secondary); the Deliver list with "2 of 3 done", Signed and Released tags and the bottom bar's "Next: release the medical certificate"; the booking-request sheet with its stacked phone footer.
- **Still not seen**: real backend data. `BookingRequestContent` and `IssueIntakeLinkButton` keep their own styling; they were not part of this pass.
- **Verified**: `tsc --noEmit` clean; 26 test files / 465 tests pass.
---
### [2026-12-14] Doctor side on Base: summary and port order (doctor side, part 5 of 5)
Closes the doctor pass started in "Doctor Post-consult on Base (part 1)". The parts, oldest first: post-consult (part 1), the doctor surface change (cream page kept, grey wells in white cards) and the dark-mode neutrals, shell and dashboard (part 2), schedule and history (part 3), chat / profile / KYC / notifications / Moonlight (part 4).
- **Port order for the main repo**: (1) `bayanhealth-tokens.css` and `globals.css` additions (`--d-*`, `--surface-quote`, the doctor surface block, the dark neutrals, doctor shell clearance); (2) `segmented.tsx`, `list-item.tsx` density, and the pure helpers `nextStep.ts`, `documentAction.ts`, `patientContext.ts` with their tests; (3) post-consult; (4) the two doctor layouts (`data-surface="doctor"`, `data-slot` shell hooks), `DoctorMobileNav`, `header.tsx` and the dashboard; (5) schedule and history; (6) chat, profile, KYC, notifications, Moonlight; (7) the guard list in `patient-mobile-guard.test.ts`.
- **Not changed anywhere**: API calls, query keys, mutations, CDS contracts, hooks' behaviour, `data-slot` names that tests or CSS key on, and the shared `SidebarContent` / `AccountControls` / `StickyActionBar` / `ButtonDock`.
- **Not verified in a browser**: Hold to release in the post-consult dock (demo data has drafts only); the booking-request sheet body (the screenshot mock's intake lacks `sections.purpose`); real backend data for all screens (every screenshot used mocks).
- **Verified at close**: `tsc --noEmit` clean; 25 test files / 461 tests pass; the guard covers every doctor file this pass touched.
- **Handoff**: `UI_HANDOFF.md` section 4 now lists the doctor density + surface layer, the doctor pure helpers, and the doctor port order.
---
### [2026-12-14] Doctor chat, profile, KYC, notifications and Moonlight on Base (doctor side, part 4 of 5)
The remaining doctor screens move onto the Base structure. Chat transport, profile saving, KYC upload and submit, and notification logic are unchanged.
- **Target Route / Surface**: `/doctor/chat` and `/doctor/chat/{bookingId}`; `/doctor/profile`; `/doctor/kyc`; the notification popover; `/doctor/moonlight`. The post-consult conversation popup shares `ChatParts.tsx`, so its composer changes too.
- **Files Modified**:
  - Chat: `src/features/doctor/components/chat/{ChatParts,DoctorChatRoom,DoctorChatShell,DoctorChatSidebar,DoctorChatEmptyPane}.tsx`.
  - `src/features/doctor/components/profile/DoctorProfileView.tsx`, `src/features/doctor/components/kyc/DoctorKycView.tsx` (`cardClass`, `pillButtonClass`), `src/features/doctor/components/notification/DoctorNotification.tsx`, `src/app/doctor/(homepage)/moonlight/page.tsx`.
  - Tests: `src/styles/patient-mobile-guard.test.ts` (9 files added).
- **Design Intent**:
  - **Chat on phones (flow fix).** The thread is sized to the visual viewport, as the patient chat room is (`useVisualViewportHeight`, passed as `--chat-vh`, with `100dvh` as the fallback), so the composer stays above the keyboard. The composer is 48px with 16px text, so iOS no longer zooms into it; it was 40px with 12px text. Send is a 48px circle. The placeholder is now "Type a clinical message…" (it no longer fit on a phone), and the Enter / Shift+Enter hint is a desktop-only caption under the field.
  - **Thread header.** 48px back control, ramp text, and a 48px "Join video" pill (was "Join Video"). On phones the reference chip (below 400px) and the "Archived" badge are hidden, because they cut the patient name short and the read-only banner below says the same thing. Copy: "Consultation ended · read-only", "Live consultation".
  - **Surfaces.** The message canvas is a grey well (`--surface-sunken`) inside the white card, with white patient bubbles and teal doctor bubbles at `m-body-md` on phones. It was the cream page colour, the same problem as the post-consult wells.
  - **Conversation list.** A 48px search pill (16px text), 40px filter chips in a labelled group, 56px rows (60px desktop) with the active row teal-tinted, and sentence-case captions.
  - **Profile.** The section tabs are a Base segmented track at 48px; "Practice Info" became "Practice" so the three tabs fit a 390px phone without wrapping. Inputs are 48px with 16px text on phones (`--d-control` from `lg`). "Save changes" is a full-width 56px pill on phones. The desktop section list uses a teal-tinted active row in place of the near-black nav fill, and sentence case ("Workspace sections", "Practice details", "Clinical signature"). The active tab icon uses `--status-available-fg`; the nav teal was invisible in dark mode. The avatar is a navy circle.
  - **KYC.** 16px cards, `--shadow-btn-inset` and `--action-primary-text` replace an `rgba` literal and `text-white`, a 56px full-width "Submit for review" on phones, and a 48px upload button. A stepped form with a dock was planned; it was left out because it would change how the page is put together, not just its styling.
  - **Notifications.** The popover uses `--m-radius-lg` and `--shadow-lg`, a 48px header, and 56px rows (60px desktop); it fits 360px phones.
  - **Moonlight.** Ramp heading ("Moonlight mode"), a token icon plate, a bordered empty card instead of dashed `bg-muted/30`, and cards without the one-sided `border-l-3` accent stripe.
- **Verified**: `tsc --noEmit` clean; 25 test files / 461 tests pass; ESLint 0 errors on the changed files (2 warnings for unused names in `DoctorProfileView.tsx` that this pass did not introduce). Screenshots at 360 dark and 390 light (thread, read-only thread, list, profile, KYC, Moonlight) and 1440 light / dark (chat split, profile, notifications), with mocks for conversations, messages and the KYC bundle.
---
### [2026-12-14] Doctor schedule and history on Base (doctor side, part 3 of 5)
`/doctor/schedule` and `/doctor/history` move onto the same Base structure as the dashboard: 16px cards, the `m-*` ramp, 48px controls on phones and `--d-*` sizes on desktop. Calendar logic, gestures, keyboard shortcuts, colour palettes, queries and mutations are unchanged.
- **Target Route / Surface**: `/doctor/schedule` (toolbar, day actions row, grid card, day/week columns, month cells, legend, every calendar popover and its phone sheet, day drawer); `/doctor/history` (page header, consultations panel, rows, empty state).
- **Files Modified**:
  - `src/features/doctor/components/schedule/`: `CalendarToolbar.tsx`, `SchedulePopover.tsx`, `DoctorScheduleView.tsx`, `TimeGrid.tsx`, `MonthDayCell.tsx`, `CalendarLegend.tsx`, and `text-white` to `--action-primary-text` in `AppointmentPopover.tsx`, `AvailabilityPopover.tsx` and `ShiftInspectorPopover.tsx`.
  - `src/features/doctor/components/consultations/CompletedConsultations.tsx`, `src/app/doctor/(homepage)/history/page.tsx`.
  - `src/features/doctor/components/DoctorMobileNav.tsx` (Return bar label truncates at 360px instead of wrapping).
  - Tests: `src/styles/patient-mobile-guard.test.ts` (11 files added).
- **Design Intent**:
  - **Toolbar.** Today, the step arrows and the Day/Week/Month switch are 48px on phones (they were 28–34px) and `--d-control-sm` on desktop. The switch sits on a sunken track with a raised selected pill. The range label may take two lines on a phone, so the Day view shows "Monday, December 14, 2026" in full; it was cut to "Monday, December …". Below 380px the title drops one step so "Month" is not clipped.
  - **Popovers and phone sheets.** `SchedulePopover` (shared by all four calendar popovers) uses a 16px radius and `--shadow-lg`, replacing a hard-coded cream `rgba` shadow. As a phone sheet it adds a grabber and uses `--m-radius-sheet`, `--m-elev-sheet` and `--m-scrim`, and raises its buttons to 48px. Placement, focus handling and dismissal are unchanged.
  - **Grid.** Day headings are sentence case ("Mon" in place of "MON"), entry blocks use `--m-radius-sm` and `--shadow-sm` on hover (was an `rgba` literal), and hour labels are tabular captions. The grid card is a 16px card without a shadow.
  - **Month on phones (flow fix).** In a 48px column every pill was cut to "9–9" or "10–1", which reads as a wrong time. Below `sm` each pill is now a coloured bar; its label stays in `aria-label` and `title`, and the day number (36px on phones) opens the full day. Desktop pills are unchanged.
  - **Day actions row and Day overview.** "0 open · 0 booked" with a 48px "Add availability" pill; uppercase "AVAILABLE / BOOKED" captions became sentence case on sunken tiles; "Day Overview" became "Day overview" and "+ Add Shift" became "+ Add shift". The day drawer has a white header, a sentence-case caption and a 48px close button.
  - **History.** The navy banner became a plain card header (title, count chip, a 48px week-stepper pill). Rows are 16px cards on phones with Conversation and Chart side by side at 48px, and one divided list group from `sm`. The status badge moved next to the title; beside the actions it pushed Chart onto a third line on phones. `emerald-*` palette classes became `--status-available-*`.
- **Verified**: `tsc --noEmit` clean; 25 test files / 443 tests pass; ESLint clean on the 12 changed files. Screenshots at 360 dark and 390 / 430 light (day, month, the add-availability sheet, history) and 1440 light / dark (week, month, an entry popover, history), with the screenshot mock extended to three completed bookings.
---
### [2026-12-14] Dark mode: cream and olive tints removed (whole app)
User feedback: in dark mode the headings and some panels had a yellow cast. Dark mode now uses cool neutrals only. This applies app-wide, because these are the shared dark tokens (patient and doctor).
- **Files Modified**:
  - `src/styles/bayanhealth-tokens.css` (dark block): `--text-heading` #f8f4e3 to #eef3f8; the inverted ramp tops `--navy-900` and `--ink-900` #f8f4e3 to #eef3f8; `--surface-warm` #171d18 to #1a222c and `--surface-warm-soft` #131a17 to #141b23 (both were olive-green on the navy theme).
  - `src/app/globals.css` (`.dark`): shadcn `--primary-foreground` `oklch(0.97 0.02 95.92)` (a warm yellow-white) to `oklch(0.98 0.005 250)`.
- **Kept**: gold and amber where they carry meaning ("Ready to start", "Soon", fever and attention tags) and the folk accent icon plates on the patient home. Those are status colours, not surface tints.
- **Gotcha**: two comments in a row directly before `--text-heading` made the dev CSS pipeline drop that declaration silently. The note is now a single comment.
- **Verified**: 25 test files / 421 tests pass; served CSS checked for `--text-heading: #eef3f8` in the dark rule; dark screenshots of the doctor Review (390), dashboard (1440) and patient home (390).
---
### [2026-12-14] Doctor surfaces: cream page kept, grey wells inside white cards (revises "Doctor ground" below)
User feedback: keep the cream page with its woven pattern. The cool grey page from the entry below is reverted. Its original problem (wells, chips, hovers and the patient quote matched the page colour) is solved inside the cards instead.
- **Files Modified**: `src/styles/bayanhealth-tokens.css` only. The `:root:has([data-surface="doctor"])` light block no longer overrides `--surface-page`, `--weave-opacity` or the `--shadow-*` set, so the page is `--cream-100` with the weave at its normal 0.08 and the warm shadows. It still sets `--surface-card` and shadcn `--card`/`--popover` to `--white`; `--surface-sunken` to `--ink-050`; `--surface-warm-soft`, `--muted` and `--accent` to `--ink-100`; `--surface-warm` and `--m-skeleton-bone` to `--ink-150`. New: `--surface-quote` is `--ink-100`, so the patient-reported quote is a cool grey well inside the white card and never matches the cream page.
- **Design Intent**: three layers that never share a colour: cream page with pattern, then white card, then grey well. Cream appears only behind the cards.
- **Verified**: 25 test files / 421 tests pass. Screenshots at 390 (Review) and 360 / 1440 (dashboard), light.
---
### [2026-12-14] Doctor shell and dashboard on Base (doctor side, part 2 of 5)
The doctor shell, tab bar and `/doctor` dashboard move onto the same Base structure as post-consult: 16px cards with 1px borders on the grey ground, sentence case in place of uppercase micro-labels, the `m-*` type ramp, 48px targets on phones and `--d-*` sizes on desktop. Layout, data, queries and mutations are unchanged.
- **Target Route / Surface**: every `/doctor/(homepage)` route (shell, rail, tab bar, "Return to consult" bar); `/doctor` (command bar, active encounter, patient queue, agenda, recent consultations); the intake and booking-request sheets and the review and accept dialogs opened from the queue.
- **Files Modified**:
  - Shell: `src/app/doctor/(homepage)/layout.tsx` (`data-slot="doctor-shell"` / `"doctor-shell-main"`; fixed `pb-[calc(6rem…)]` / `10rem` padding and the `group/doctor-shell` variant removed; rail is a 16px card without `shadow-lg`), `src/app/globals.css` ("Doctor shell bottom clearance": tab bar + lift + 16px, plus 64px when `live-encounter-return` is present, via `:has()`; 0 from `lg`), `src/features/doctor/components/DoctorMobileNav.tsx`, `src/features/doctor/components/header.tsx`.
  - Dashboard (`src/features/doctor/components/homepage/`): `DoctorHome.tsx`, `DoctorCommandBar.tsx`, `ActiveEncounterCommandCenter.tsx`, `DoctorPatientQueue.tsx`, `DoctorDashboardDrawer.tsx`, `TriageDetailsModal.tsx`, `AcceptConsultModal.tsx`, `UpcomingTodayCard.tsx`, `DoctorRecentConsultations.tsx`, `queueCard.ts` (`RAIL_CARD_CLASS` radius).
  - Tests: `src/styles/patient-mobile-guard.test.ts` (13 files added: both doctor layouts, nav, header and the dashboard files above).
- **Design Intent**:
  - **Tab bar: one active signal.** Same pattern as the patient bar: one pill slides between tabs (transform only; reduced motion moves it without sliding), plus label weight and icon stroke. The per-tab fill is gone. `--m-elev-float` in light, a hairline in dark. Labels are 12px so "Dashboard" fits a quarter of a 360px bar. The queue count chip stays.
  - **Return to consult bar.** 16px radius, `m-press`, ramp text, a 40px "Return" pill inside the 56px bar (the whole bar is the link).
  - **Command bar.** The folk-mosaic stripe along the card's top edge is removed (the rail keeps the brand band). "HELLO," in uppercase teal became a caption "Hello · Mon · Dec 14, 2026" above the name. The duty switch is a 56px row (44px desktop) on a white surface when offline, teal-tinted when on duty. It read as a disabled grey capsule before. Copy "On-duty" is now "On duty". The bell matches the row height. Shift numbers are sunken tiles with sentence-case labels; loading uses `m-skeleton` instead of `animate-pulse`.
  - **Active encounter (flow fix).** On phones "Open room" takes its own full-width 48px line under the thumb; with three buttons sharing 360px it wrapped to two lines. View intake and the no-show control share the line above. Desktop keeps one inline row at `--d-control`. `text-white` / `ring-white` / `border-white` became `--text-on-brand`.
  - **Patient queue.** The heading is sentence case with a count chip. Phones keep separate 16px row cards with 48px actions. From `sm` the rows are one bordered list group with hairline dividers and 36px actions, replacing bordered rows inside a tinted frame inside the workstation card. Badges keep their words ("Ready in room", "On-demand", "Scheduled booking") so queue type is never told by colour alone; the scheduled badge moved from `--surface-brand/10` to `--surface-brand-soft`. "Accept Consult →" is now "Accept consult". The standby panel heading "Triage radar active · ready for patients" is now "Ready for patients" (there is no radar), and Refresh is a 48px pill on phones.
  - **Agenda.** The navy banner that only named the month became a plain header, "Today's agenda" plus the date. Navy is kept for today's pill in the week strip. Rows are 48px on phones and 44px on desktop with tabular times.
  - **Recent consultations.** Sentence-case headings, rows as one divided list group (44px), a 36px "Chart →" pill, and sunken empty and summary panels.
  - **Sheets and dialogs.** The intake and booking-request drawers and the review and accept dialogs (already bottom sheets on phones) use `--m-radius-sheet`, `--m-elev-sheet` and `--m-scrim`, white headers and footers instead of cream, 48px close buttons, sentence-case labels and pill buttons (48–56px on phones). The booking-request footer stacks with the primary on top on phones. Copy: "Send to other doctors", "Confirm & send intake", "Booking request", "Intake record", "Pre-acceptance review", "Clinical duty confirmation". `text-amber-600` became `--attention-fg`.
- **Not changed**: `SidebarContent` / `AccountControls` (shared with the patient rail), the queue's accept, claim-race and no-show logic, polling, query keys, and every `data-slot` tests or CSS key on.
- **Verified**: `tsc --noEmit` clean; 25 test files / 421 tests pass (guard +26 assertions); ESLint clean on the 14 changed files. Screenshots at 360 / 390 light, 360 / 430 dark, 1280 dark and 1440 light with a mocked queue (ready, on-demand, scheduled), idle, and `/doctor/schedule` with the Return bar.
- **Not seen**: the booking-request sheet body. With the screenshot mock's minimal intake, `BookingRequestContent`'s `IntakeSummary` throws on `form.sections.purpose`. That is the mock's data shape, in a file this pass did not touch.
---
### [2026-12-14] Doctor ground: cool grey page, white cards, cream for the patient's words
On the doctor side, wells, hover states, chips and the patient quote used the same cream as the page, so nested surfaces didn't separate from the ground. The doctor side now uses Base's layering: a cool, navy-tinted grey ground, white cards, faint grey wells. Cream is kept for one meaning only: what the patient said. Light theme only; dark is already a cool navy. The patient side and the public pages keep cream.
- **Target Route / Surface**: every route under `/doctor` (the `(homepage)` shell and `/doctor/post-consultation`), plus sheets, dialogs and popovers opened from them.
- **Files Modified**:
  - `src/styles/bayanhealth-tokens.css`: new `--surface-quote` (light `--cream-100`, dark `--surface-raised`); new block `:root:has([data-surface="doctor"]):not(.dark):not([data-theme="dark"])` that remaps `--surface-page` to `--ink-100`, `--surface-card` to `--white`, `--surface-sunken` to `--ink-050`, `--surface-warm-soft` to `--ink-100`, `--surface-warm` to `--ink-150`, `--m-skeleton-bone` to `--ink-150`, the shadcn `--card`/`--popover` to `--white` and `--muted`/`--accent` to `--ink-100`, `--weave-opacity` to 0.05, and the light `--shadow-*` set to navy-tinted values.
  - `src/app/doctor/(homepage)/layout.tsx`, `src/app/doctor/post-consultation/layout.tsx`: `data-surface="doctor"` on the shell element.
  - `postConsultation/WorkspaceSection.tsx`: `IntakeBlock` uses `bg-(--surface-quote)` (was `bg-(--surface-sunken)` plus a `dark:` override).
- **Design Intent**:
  - **Why `:has()` on `:root`.** Sheets and dialogs are portaled to `<body>`, outside the shell element. Setting the remap on `:root` when a doctor shell is mounted means they follow it with no JavaScript. No component class names changed except `IntakeBlock`.
  - **Why grey and not another tint.** `--ink-100` (#edf2f6) comes from the existing neutral ramp and is tinted toward Brand Navy, so it sits with navy text and teal actions without adding a colour. White cards on it separate at a glance; faint `--ink-050` wells separate from both.
  - **Cream means "the patient said this".** On the grey ground the intake quote is the only warm surface, next to the doctor's white note fields. Vital tiles inside it stay white with a 1px border.
- **Porting**: copy the token block and `--surface-quote`, add `data-surface="doctor"` to the two doctor shells, then swap the `IntakeBlock` class. To roll back, remove the attribute.
- **Verified**: `tsc --noEmit` clean; 25 test files / 395 tests pass; ESLint clean on the three TSX files. Screenshots at 390/430 and 1440 (Review, Deliver, Finish sheet, dashboard) in light; dark is unchanged by design.
---

### [2026-12-14] Doctor Post-consult on Base (doctor side, part 1 of 5)

The post-consult workspace moves onto the same Base structure as the patient app (entries below), with a desktop density layer so the doctor desktop stays compact. Desktop keeps its single SOAP column and resizable patient panel: restyled, not restructured. This is the review checkpoint before the shell, dashboard, schedule, history, chat, profile and KYC follow.

- **Target Route / Surface**: `/doctor/post-consultation/id?consultationId=…&bookingId=…` (phone Review / Assess / Deliver screens, open-document screen, desktop column and patient panel, Finish sheet, ER sheet, conversation popup).
- **Files Added**:
  - `src/components/ui/segmented.tsx` (Base segmented control)
  - `postConsultation/PatientContextSheet.tsx`, `postConsultation/patientContext.ts`
  - `postConsultation/nextStep.ts`, `postConsultation/nextStep.test.ts`
  - `postConsultation/documentAction.ts`, `postConsultation/documentAction.test.ts`
- **Files Modified**:
  - Tokens and primitives: `src/styles/bayanhealth-tokens.css` (doctor density block `--d-control` 40px, `--d-control-sm` 36px, `--d-row` 44px, `--d-row-2line` 60px, `--d-gutter` 24px); `src/components/ui/list-item.tsx` (opt-in `density="compact"` on `ListItem`, `ListGroup`, `SectionHeader`; `selected`; `SectionHeader trailing`; now `"use client"`); `src/components/ui/list-item-helpers.ts` (`listItemHeightClass`); `src/app/redesign/mobile-base/MobileBaseSpecimen.tsx` (compact example).
  - Post-consult (`src/features/consultation/components/postConsultation/`): `AssessmentFirstWorkspace.tsx`, `WorkspaceChrome.tsx`, `WorkspaceSection.tsx`, `ClinicalNotesCard.tsx`, `SoapSummaryCards.tsx`, `CandidatePicker.tsx`, `DeliverablesDeck.tsx`, `ArtifactCard.tsx`, `ArtifactPayloadEditor.tsx`, `ArtifactPayloadView.tsx`, `PatientRail.tsx`, `CareContinuityPanel.tsx`, `ConversationLink.tsx`, `ConversationPopup.tsx`.
  - Shared: `features/consultation/components/emergency/SendToErControl.tsx`, `features/doctor/components/PatientSafetyStrip.tsx`.
  - Tests: `src/styles/mobile-tokens.test.ts` (`--d-*` tokens), `src/styles/patient-mobile-guard.test.ts` (list renamed `MIGRATED_FILES`, alias `MIGRATED_PATIENT_FILES` kept; 21 doctor files added), `src/components/ui/mobile-primitives.test.ts`.
- **Design Intent**:
  - **Phone header: one row, nothing clipped.** Was three stacked bars with four pills (Intake, History, Conversation, ER); at 440px the ER button was cut off. Now: a 48px back control, the patient name and age/sex, one **Patient** button and the **ER** button (both 48px). The full-width allergy line and the step tabs stay; the tabs are a Base `Segmented` (48px) and still hide while a field is focused. Below 380px the Patient label is screen-reader only.
  - **Patient sheet (flow fix).** The Patient button opens one sheet with tabs **Intake | History | Chat**: the same `PatientDetails` and editable `PatientHistoryPanel` (same props) that lived in two separate bottom modals, plus a Chat row. It opens on History when a chart draft is unsaved (the button carries the same dot), otherwise on Intake (`defaultPatientTab`). The conversation popup and its 3-minute follow-up window are unchanged: `ConversationLink` gained a controlled mode (`open`, `onOpenChange`, `hideTrigger`, `returnFocusRef`, `onStatusChange`), and while a follow-up runs its countdown shows on the Patient button.
  - **Desktop header.** One 64px row: identity, the stepper (still plain, non-pressable text, per pilot feedback), Refresh, Conversation and ER at `--d-control` size.
  - **SOAP sections.** One card each (16px radius, 1px border, no shadow). The S/O/A/P tile is a quiet caption before the title ("S · Subjective"). Headers are 56px on a phone, 48px on desktop.
  - **Patient quote vs. your note (flow fix).** What the patient reported is a quote: no border, an 8px corner, a sunken tint and a quote mark, with the chief complaint set as a blockquote. The doctor's field below has a pen mark, a white surface and its own label, so the pre-filled "Headache" no longer looks like a second copy of the intake. Vitals tiles use the 8px radius and the ramp.
  - **One next step (flow fix).** The bottom bar is a Base dock: one status tag with a one- or two-line note, and one primary action (56px on a phone, 40px on desktop). Its nine states are extracted unchanged into `deriveNextStep()` (tested), except the final state, which now reads **"All documents done"** and leaves **Finish** as the only (primary) action. On desktop, when the document the bar would open is already open in the pane, the bar drops its action so the pane's own dock is the only primary.
  - **Assess.** Diagnosis, ICD-10 code and description are 48–56px on phones, 40px on desktop, with the ramp. Diagnosis suggestions sit under a hairline instead of a card inside the card, as Base list rows with a chevron; AI provenance keeps the `--ai-*` styling. The phone "confirmed assessment" row is a list row with a check plate. `LockNotice`: same reasons, controls, order and copy, at 48px / 40px.
  - **Deliver (flow fix).** The document list opens with a **"Documents · N of M done"** header and a progress bar (filled by `scale`, compositor-only). Rows are Base list rows (56px phone, 44px desktop, chevron on phones); keyboard shortcuts (↑/↓, E, S) and roving focus are unchanged. The open document on a phone has a sticky "← Documents" bar.
  - **One action per document (flow fix).** `primaryDocumentAction()` (tested) picks the single primary: **Review & sign** (draft), **Hold to release** (signed, patient-facing), **Next document** (released, or signed records-only), **Save changes** (editing), **Draft it again** (out of date). Edit, Preview & print and More sit in a quiet secondary row above it. `HoldToReleaseButton` is unchanged in behaviour: 2000ms, `touch-none`, the hint, the `transitionend` confirm and the cancel paths. It only accepts a size `className`, and its inset shadow is now the `--shadow-btn-inset` token.
  - **Fewer boxes.** The document body no longer sits in a cream box inside the pane, and the editing state is one flat region with a teal "Editing" note; nesting goes from 3–4 levels to 1–2.
  - **Start a document.** "Draft with AI" / "Write it myself" are larger tiles (16px radius, whole-surface press); "Not needed" stays a quiet link.
  - **Finish.** The record review is list rows (56px / 44px); the outstanding groups are hairline-separated rows instead of cards. Copy, actions and the unsaved-history reminder are unchanged.
  - **Panel and polish.** Patient panel: 16px radius, 44px header, 36px toggles; resizing, keyboard control and the saved width (`bh:post-consult:rail-width`) are unchanged. Follow-up chips are 48px on phones. On very wide screens (`2xl`) the reading column is capped at 60rem. Custom `rgb()` shadows are replaced by `--m-elev-*`; `text-white` by `--text-on-brand`; one-off pixel font sizes by the `m-*` ramp.
- **Device Optimization**: Phone first (48px controls, 56px primaries, 16px inputs, thumb-zone docks), and desktop kept dense through `--d-*` (40/36px controls, 44px rows, 14px text from `lg`). Checked in headless Chrome at 360/390/430/440px light and dark plus 1280 and 1440px: Review, Assess (draft), confirmed, Deliver list, open document, start-document tiles, safety lock, on hold, Finish sheet, Patient sheet (all tabs), with no horizontal overflow and no console errors.
- **Tokens & Primitives Used**: `--d-*`, `--m-*`, `m-*` ramp, `m-press`, `ListItem`/`ListGroup density="compact"`, `Segmented`, `ResponsiveSheet`, `Skeleton variant="shimmer"`, `--ai-*`, `--attention-*`, `--danger-*`.
- **Verified**:
  - `tsc --noEmit` clean. `vitest`: 25 files, 395 tests pass (new: `nextStep.test.ts` (11 states incl. desktop/phone), `documentAction.test.ts`, `defaultPatientTab`, `listItemHeightClass`, `--d-*` tokens; the guard now covers 61 files). `motion-guard.test.ts` passes.
  - ESLint on the 26 changed files: 0 errors, 9 warnings; `AssessmentFirstWorkspace.tsx` carries the same 8 warnings as `HEAD`.
  - **Not seen**: a signed or released document (the demo consultation only has drafts, and those states are not mockable without a backend), so **Hold to release in the dock was not exercised in a browser**; its code path is unchanged. Real backend data and a real iOS keyboard were not used.
- **Upstream Porting Notes**:
  - **Port order:** `--d-*` tokens → `list-item.tsx` / `list-item-helpers.ts` / `segmented.tsx` → `nextStep.ts`, `documentAction.ts`, `patientContext.ts` (+ tests) → `ConversationLink.tsx` (controlled mode) → `PatientContextSheet.tsx` → the rest of `postConsultation/`.
  - **Kept as-is:** the assessment-first gate and the phone Deliver redirect; `LockNotice` content; `?view=` / `&doc=` and their push/replace history; all `data-slot`s (`sticky-action-bar` is now on the dock itself; new: `patient-context-trigger`, `patient-context-sheet`, `artifact-dock`, `document-progress`, `data-next-step`, `data-primary`); `.bh-paper` documents untouched; no API, CDS contract, hook or query-key change.
  - **`StickyActionBar` is no longer used by post-consult** but the component itself is unchanged.
  - **Shared files:** `PatientSafetyStrip.tsx` (only caller is the workspace header), `SendToErControl.tsx` (only caller is the workspace; 48px phone / 40px desktop trigger), `list-item.tsx` (density is opt-in; patient rows unchanged; the file is now a client component).
  - **Copy changes** (flow fixes only): "Review & sign" (was "Sign"); "All documents done" (was "N of M done" in the final state); new labels "Patient", "Documents", "None started", "Open conversation", "Read the thread or start a 3-minute follow-up", "Follow-up open · m:ss left".

### [2026-12-14] Patient Mobile Layer (Uber Base structure), Part 2: Intake, Health, Profile, Chat, Auth, Consult Room

Continues the entry below. The same `--m-*` tokens, `m-*` type ramp and primitives, applied to the rest of the patient loop.

- **Target Route / Surface**: booking intake (`/patient/booking/getBooking/[id]` intake step) and public `/intake/[token]`; `/patient/health` (all tabs); `/patient/profile` and its subpages; `/patient/chat` and `/patient/chat/[bookingId]`; `/signIn`, `/signUp`, `/forgot-password`, `/confirm`; the patient side of `/consultation/room/[bookingId]`.
- **Files Added**:
  - `src/hooks/visual-viewport.ts`, `src/hooks/visual-viewport.test.ts`, `src/hooks/use-visual-viewport-height.ts`
- **Files Modified**:
  - Intake: `intake/IntakeChoice.tsx`, `intake/IntakeNavFooter.tsx`, `intake/AuthenticatedIntakeForm.tsx`, `app/intake/[token]/page.tsx`
  - Health: `health/PatientHealthView.tsx`, `health/HealthOverviewTab.tsx`, `health/PatientRecordsTab.tsx`, `health/MyMedicalHistoryCard.tsx`, `redesign/primitives.tsx` (`SegmentedTabs size="touch"`, opt-in)
  - Profile and chat: `profile/PatientProfileSettings.tsx`, `profile/ProfileSubPage.tsx`, `chat/PatientChatList.tsx`, `chat/PatientChatRoom.tsx`
  - Auth: `app/(auth)/layout.tsx`, `app/(auth)/confirm/page.tsx`, `authentication/components/AuthBox.tsx`, `authentication/components/SignUpFlow.tsx`, `authentication/components/forms/SignInForm.tsx` (eye button), `SignUpBottomPickers.tsx`
  - Consult room (patient side): `components/consultation/PatientCompanionSuite.tsx`, `consultation/components/session/ConsultationRoom.tsx` (root safe area, Leave button, dark video well), `media/components/ConsultationVideo.tsx` (pre-join panel, compact-strip controls below `lg`)
- **Design Intent**:
  - **Intake.** Question labels, hints and errors move to the ramp (`m-label-lg` for the 17px question, `m-body-md` for the 15px lines). The step header uses `m-heading-sm`/`md`. The progress bar animates `scale` instead of `width`. The action bar becomes a Base dock: an upward shadow instead of a top border, a 56px Continue pill that fills the row on phones, a 56px pill Back. "Loading your intake…" text is now a shimmer skeleton; the retry button is 48px (`size="touch"`). The public intake page gets the large-title top bar and the satin ground. Schemas, field names and step logic are untouched.
  - **Health.**
    - Tabs are 48px, sized to their label (they truncated to "Ove…" at 360px), and scroll-snap when the row is narrow. Tab content cross-fades (`animate-m-fade`, opacity only).
    - Overview is sections, not a stack of same-weight cards: Health identity is a flat four-cell stat strip (2×2 below 380px), Next follow-up and Prescribed are `ListGroup` rows under `SectionHeader`s. The medical-history card keeps its surface but drops the folk trim and the shadow.
    - **Layout fix:** the Overview grid stretched its rows (`align-content: stretch`) and the `h-full` care-plan and daily-tip panels then filled the stretched height, which clipped the medical history list and painted a tall empty purple block over the sections below it. The grid is `content-start`, its columns do not grow or shrink their children, and the two `h-full` panels are wrapped so they size to their content (Home's equal-height grid still gets `h-full`).
    - Records filter chips are 48px in a horizontal scroll row on phones; row text uses the ramp.
  - **Profile.** Settings rows are Base list rows: 56px, a 40px toned icon plate, a 16px label, 20px chevron, press overlay. Groups are 12px-radius lists with a plain label above (no uppercase overline). The identity block is a left-aligned avatar and name instead of a centred 84px avatar. Sign out and dark mode are unchanged.
  - **Chat.**
    - The conversation list is one grouped list of 72px rows instead of separate cards.
    - The room was `h-[calc(100dvh-9rem)]`, sized for a tab bar that no longer shows there, and the 15px composer zoomed iOS. It is now sized to the **visual viewport** (`useVisualViewportHeight`), so the composer stays above the on-screen keyboard; it falls back to `100dvh`. The header is a 56px top bar with 48px back and video controls; the composer has 48px controls, 16px text and safe-area padding.
  - **Auth.**
    - The auth shell was `h-dvh overflow-hidden`, the sign-up card a fixed `h-[660px]`, and the sign-up step area "strictly non-scrollable", so tall steps clipped, worst with the keyboard open. The shell now scrolls as one page and card heights are minimums only.
    - On phones the card is a full-bleed sheet rising from the bottom (24px top corners, `--m-elev-sheet`), keeping the form in the thumb zone. The folk ribbon at the top stays (auth is a signature moment).
    - Sign-up's Back/Next row is a sticky Base dock with 56px buttons and safe-area padding; step titles use `m-heading-md`.
    - Touch targets raised to 48px: password eye (40px), picker triggers (44px), specialty rows (44px), date-picker cells (36px), "Create an account", "Resend".
    - `/confirm`: a tokenized 56px code field (it had no border colour or height), a 56px brand-pill submit (was the 32px default button), ramp typography.
  - **Consult room, patient side.** Companion tabs are 48px at 14px (were 44px at 12px). The "If video disconnects" bar uses `--attention-*` instead of raw `amber-*`. The pre-join panel uses folk-teal tokens instead of raw `teal-*`/`slate-*`, and its buttons no longer collapse when the video well is short (`shrink-0`; "Connect with Doctor" rendered about 24px tall at 390px). Compact-strip controls are 48px below `lg` (36px before), unchanged on desktop. The room root now pads the right safe-area inset as well as the left. In dark mode the video well no longer shows a cream patch around the pre-join panel, and the active companion tab is a raised surface rather than the shadcn teal fill.
- **Device Optimization**: Patient mobile-first. Checked in headless Chrome at 360/390/430px, light and dark, plus 1440px: intake, Health (all states with `?chartPreview=maria`), profile, chat list and room (including a 500px-tall viewport standing in for an open keyboard), sign-in, sign-up at 360×640 and 360×380, confirm, and the room as the patient. The doctor's demo room at 1440px is unchanged.
- **Tokens & Primitives Used**: `--m-*` tokens, `m-*` ramp, `ListItem`, `ListGroup`, `SectionHeader`, `Skeleton variant="shimmer"`, `ListItemSkeleton`, `MobileTopBar`, `BrandCtaButton size="lg"`, `SegmentedTabs size="touch"`, `useVisualViewportHeight`, `--attention-*`, `--folk-teal-*`.
- **Verified**:
  - `tsc --noEmit` clean. `vitest`: 23 files, 326 tests pass (new: `visual-viewport.test.ts`; the patient guard now covers 40 migrated files). `eslint` on the 96 changed files: 0 errors, 10 warnings, all `react-hooks/set-state-in-effect` of the kind the repo already carries.
  - **Not seen**: a real iOS keyboard (the visual-viewport path was checked by geometry only), real backend data in the room, and a live Daily call.
- **Upstream Porting Notes**:
  - `ConsultationVideo.tsx` and `ConsultationRoom.tsx` are **shared with the doctor**. The changes are token swaps, `max-lg`-only control sizes (`lg:` restores the old values), the right safe-area inset, and a dark-mode video-well colour. `DoctorClinicalCompanionSuite` was not modified.
  - `SegmentedTabs` gained `size="touch"`; the default and `sm` are unchanged. Only Health passes it.
  - `useVisualViewportHeight` is client-only and returns `null` on the server and first render, so SSR output is unchanged (`100dvh`).
  - Auth now scrolls the page instead of clipping. If upstream relies on `h-dvh` on `(auth)/layout.tsx` for anything else, keep `min-h-dvh`.
  - No schema, field name, query key, route, API call or copy changed. "Verifying…" on `/confirm` was already correct in source; the mojibake seen earlier was a terminal encoding artefact.

### [2026-12-14] Patient Mobile Layer (Uber Base structure): Tokens, Primitives, Shell, Home and Booking

Part 1 of the patient mobile pass. It applies the structure of Uber's Base design system (4px sizing grid, a fixed type ramp, elevation only on floating layers, a darkening press overlay, decelerate-in motion, list rows, a bottom button dock, a large-title top bar) to the patient side. The BayanHealth skin stays: Navy, Teal, Cream. The folk pattern stays only on the home header, auth, and the milestone scenes.

- **Target Route / Surface**: `/patient`, `/patient/booking`, `/patient/booking/search`, `/patient/booking/doctor/[doctorId]`, `/patient/booking/createBooking`, `/patient/booking/createBooking/[id]`, `/patient/booking/getBooking/[bookingId]` (payment step and context bar), the patient shell (tab bar, live-consultation dock) on every `/patient/*` route, and the dev-only specimen `/redesign/mobile-base`.
- **Files Added**:
  - Tokens and tests: `src/styles/mobile-tokens.test.ts`, `src/styles/patient-mobile-guard.test.ts`
  - Primitives: `src/components/ui/list-item.tsx` (`ListItem`, `ListGroup`, `SectionHeader`), `src/components/ui/list-item-helpers.ts`, `src/components/ui/button-dock.tsx` (`ButtonDock`), `src/components/ui/tile.tsx` (`Tile`), `src/components/ui/mobile-top-bar.tsx` (`MobileTopBar`), `src/components/ui/mobile-top-bar-state.ts`, `src/components/ui/mobile-primitives.test.ts`
  - Shell rules: `src/features/patient/lib/patientChrome.ts`, `src/features/patient/lib/patientChrome.test.ts`
  - Illustrations: `src/components/primitives/Illustration/registry.test.ts`, `docs/illustrations/BASE_MOBILE_PROMPTS.md`
  - Booking: `src/features/booking/components/BookingFormLoading.tsx`
  - Specimen: `src/app/redesign/mobile-base/page.tsx`, `src/app/redesign/mobile-base/MobileBaseSpecimen.tsx` (returns `notFound()` in production)
- **Files Modified**:
  - `src/styles/bayanhealth-tokens.css`: new "Patient mobile layer" block (`--m-*`, light and dark). **Bug fix:** the font-size token `--text-body: 1rem` is renamed `--fs-body`. It shared its name with the body-text colour token on `:root`, so in light mode every `color: var(--text-body)` was invalid and fell back to the inherited colour (often navy). Nothing read it as a size.
  - `src/app/globals.css`: `@utility` type ramp (`m-display`, `m-heading-lg|md|sm`, `m-label-lg|md|sm`, `m-body-lg|md|sm`, `m-caption`), `m-press`, `m-skeleton`; keyframes `m-shimmer`, `m-fill-x`, `m-fade`, `m-rise` with reduced-motion counterparts; patient-shell bottom clearance rules.
  - `src/components/ui/skeleton.tsx`: opt-in `variant="shimmer"` (default unchanged), plus `ListItemSkeleton` and `CardSkeleton`.
  - Shell: `PatientShell.tsx`, `PatientPage.tsx`, `NavBar.tsx`, `ActiveConsultationBanner.tsx`, `PatientPageHeader.tsx`, `Breadcrumb.tsx` (new `inline` variant), `health/PatientHealthView.tsx` (header search action and filter input only).
  - Home: `homepage/PatientHome.tsx`.
  - Booking: `BrandUI.tsx` (`BrandCtaButton size="lg"`, `TogglePill` 48px, `EmergencyNote`), `FormSection.tsx`, `DoctorFilterSearch.tsx`, `patient/BookingPathChooser.tsx`, `doctor/DoctorList.tsx`, `patient/DoctorSearchView.tsx`, `patient/DoctorSearchPanel.tsx`, `app/patient/booking/search/page.tsx`, `app/patient/booking/doctor/[doctorId]/page.tsx`, `patient/OnDemandBooking.tsx`, `doctor/DoctorBooking.tsx`, `doctor/DoctorBookingLoader.tsx`, `app/patient/booking/createBooking/page.tsx`, `consultation/PaymentStep.tsx`, `consultation/BookingWizard.tsx`, `consultation/StepsIndicator.tsx`, `patient/PatientBookingDetail.tsx` (`BookingContextBar` only).
- **Design Intent**:
  - **One system instead of ad hoc values.** Patient screens used about 14 one-off pixel font sizes (11–22px), six control radii and four button shapes. Migrated files now use the `m-*` ramp (Base Paragraph / Label / Heading sizes set in Inter), radii of 8/12/16/24px (`--m-radius-*`), and the pill only for primary CTAs, chips and the tab bar.
  - **Elevation by layering.** Sections sit flat on the page with a 1px border. Shadows are only on floating layers: `--m-elev-float` (tab bar, live dock), `--m-elev-above` (button dock), `--m-elev-sheet`. Pressed rows and tiles use Base's darkening overlay (`m-press`), not a lift.
  - **Chrome rules (the Uber pattern).** `patientChromeFor(pathname)` shows the tab bar only on `/patient`, `/patient/health`, `/patient/booking`, `/patient/profile` and `/patient/chat`. Flow screens (search, doctor page, booking forms, booking detail, chat room, profile subpages) hide it and use a top-bar back control and a bottom button dock. The live-consultation dock follows the tab bar on phones, keeps floating on desktop, and still hides on the same consultation's screens.
  - **Bottom clearance computed, not guessed.** `<main>` used to reserve 10.5rem on every screen, and pages added another 6rem, leaving up to ~16rem of dead space. Clearance now comes from `:has()` rules on what is docked: none on flow screens, the tab bar on roots, plus the live dock when it shows.
  - **Inner-page headers: Base large-title top bar.** `PatientPageHeader` (props unchanged; `subtitle` still not rendered) is now a light 56px sticky bar with a 48px back control and the title set large under it. The title moves into the bar when it scrolls under it, so the back control never scrolls away. On tab roots without a back control, the bar overlays the large title instead of spending 56px of empty ground. The teal band and mosaic are kept only on the home header.
  - **Tab bar.** One active signal (the sliding pill plus label weight); the icon-settle animation and the gold dot are gone. Labels are 14px.
  - **Live-consultation dock.** No folk trim; 16px radius, floating elevation, 48px primary chip. The tools sheet uses Base list rows (whole row is the target) and a care-route tracker whose current stop fills once with a `scaleX` animation.
  - **Home.**
    - Header: a 56px search pill and a 48px bell. On phones, search opens a full-screen panel with its own top bar and Base list rows. Desktop keeps the anchored dropdown. Links, copy and the search submit behaviour are unchanged.
    - Emergency notice: one slim row with a 48px "Call 911" button (was 36px).
    - Status card: only when something is live (live room, queue, unfinished booking, upcoming, just finished). Flat Base card: status tag, title, one line, a 56px CTA. The raw `amber-*` / `slate-*` classes on the unfinished state are now `--attention-*` tokens. Idle patients see no card; the idle hero's copy ("A PRC doctor is available within 5–15 minutes") moved into the "Consult now" tile, so it is not shown twice.
    - Services: two large tiles (Consult now, Schedule), then a 3-column grid of the other six. At 360px each tile is ~104px, so no label truncates (it did at 12.5px in the old 4-column grid). Hrefs unchanged.
    - "For you" is a horizontal snap row on phones and a stack on desktop. The guarantee list is a plain `ListGroup`.
    - Loading: a shimmer `CardSkeleton`. Tiles get one staggered `m-rise` entrance per session (`usePlayOnce`).
    - **Bug fix:** `getActiveConsultation()` (localStorage) was read during render, so the server HTML and the first client render disagreed whenever a consultation was cached on the device, and React threw a hydration error. It is now read after mount.
  - **Booking entry.** The path chooser and doctor list use the 16px card radius and the type ramp. Doctor rows are one pressable card each (avatar, name over up to two lines, specialty, next available, up to three slot chips, the action label). The `mx-4`/`px-4` insets that stacked to 32px per side are gone: one 16px gutter. Search and filter controls are 48px with 16px text (the 14px input zoomed on iOS). The doctor page groups slots by day as 48px time chips, and "Book appointment" sits in the button dock with the picked time above it. Shimmer skeletons replace the spinner and `null` fallbacks.
  - **Booking steps.** On-demand booking, doctor booking and the payment step put their CTA in the `ButtonDock` (56px pill, safe-area padding). The payment dock shows "Total to hold", which the receipt already holds; no value is computed. The doctor-booking CTA was shadcn `bg-primary rounded-xl`; it is now the brand pill. The "Sign in required" note uses `--attention-*` instead of raw amber. `createBooking`'s `<div>Loading...</div>` fallback is a `BookingFormLoading` skeleton. The step tracker's progress line animates `scale` instead of `width`/`height` (compositor-only). The booking context bar is a sticky Base bar with a borderless 48px back control.
- **Device Optimization**: Patient mobile-first. Every new or migrated control is at least 48px, primary CTAs are 56px in the thumb zone, inputs are 16px, and all screens were checked at 360 / 390 / 430px in light and dark. Desktop (1440px) keeps the floating rail and the two-column home and booking layouts: on `lg` the dock is a plain inline row (`max-w-xl`). The doctor portal is untouched (see porting notes).
- **Tokens & Primitives Used**: `--m-radius-sm|md|lg|sheet`, `--m-elev-float|above|sheet`, `--m-press`, `--m-scrim`, `--m-target(-lg)`, `--m-row(-2line)`, `--m-topbar`, `--m-nav`, `--m-ease-enter|exit|move`, `--m-dur-press|quick|sheet|enter`, `--m-skeleton-bone|sheen`; `m-*` type utilities; `ListItem`, `ListGroup`, `SectionHeader`, `Tile`, `ButtonDock`, `MobileTopBar`, `Skeleton variant="shimmer"`, `CardSkeleton`, `ListItemSkeleton`, `BrandCtaButton size="lg"`, `ResponsiveSheet`.
- **Illustrations (Figma)**: the Figma MCP server exposed no tools in this session, so the Base illustration set was **not generated**. `docs/illustrations/BASE_MOBILE_PROMPTS.md` holds a master style block and one prompt per asset (8 service tiles, `consult-now`, `book-later`, five WebP-to-SVG redraws, `auth/welcome`) for file `9EbqE1fI8vfElcVu0QUQtG`. `Tile` falls back to its Lucide icon for any unregistered name, so nothing breaks before the files land. `registry.test.ts` checks every registered file exists and every SVG is under 25 KB.
- **Verified**:
  - `tsc --noEmit` clean; `vitest`: 22 files, 290 tests pass (new: token layer and doctor-portal protection, type utilities, `--text-body` colour-only, per-file patient guard, top-bar state, list-item helpers, chrome rules, illustration registry). `motion-guard.test.ts` passes.
  - Headless Chrome over CDP with mocked API responses (no backend writes): home in idle, live, waiting, unfinished, scheduled and post-consult states; the phone search panel; Book; search; doctor page with a picked slot; on-demand and doctor booking; the payment step; at 360/390/430px light and dark, plus 1440px. No horizontal overflow; no console errors after the hydration fix.
  - **Not seen**: real backend data, a real iOS keyboard.
- **Upstream Porting Notes**:
  - **Port order:** `bayanhealth-tokens.css` mobile block and the `--fs-body` rename → `globals.css` utilities, keyframes and shell-clearance rules → `src/components/ui/{list-item,list-item-helpers,button-dock,tile,mobile-top-bar,mobile-top-bar-state,skeleton}.tsx` → `patientChrome.ts` → shell files → home → booking files.
  - **Doctor-portal safety:** no existing token name changed (`mobile-tokens.test.ts` pins `--radius-xs…xl`, `--shadow-xs…lg` and `--radius`). shadcn `Button`, `Input` and `Tabs` defaults are unchanged. Shared files touched with opt-in or patient-only effects: `skeleton.tsx` (new variant; default unchanged), `BrandUI.tsx` (patient booking only), `FormSection.tsx` (title wraps centred; also used by intake and profile forms), `StepsIndicator.tsx` (patient wizard only). `StickyActionBar` (doctor post-consult) was **not** modified; `ButtonDock` is a separate component.
  - `PatientHome.tsx`: the `cachedActive` read moved into an effect. Keep that when merging; it fixes a hydration error.
  - The shell's bottom padding now depends on `data-slot="patient-shell"`, `"patient-shell-main"`, `"patient-nav-pill"` and `"active-consultation-banner"` with `data-mobile`. Keep those attributes.
  - Copy, hrefs, query keys, form registrations and API calls are unchanged. `data-testid`s untouched; `data-slot`s preserved (`doctor-card` moved from a `div` to an `li`).
  - `/redesign/mobile-base` is design scaffolding (production `notFound()`); porting it is optional.

### [2026-12-13] Non-Obstructive Patient Healthcare Partner Slots (`SponsoredPartnerCard`)

- **Target Route / Surface**:
  - Waiting Room (`FindingStep.tsx` — below `WaitingJeepney` and `WhileYouWait`, active waiting state only)
  - Patient Home (`PatientHome.tsx` — below the 4×2 Services Grid & `"For you"` tips, never above clinical CTAs)
  - Post-Consult & Medicines (`CompletedStep.tsx` & `PatientMedicinesTab.tsx` — strictly outside `.bh-paper` clinical documents)
  - Med Hub Article Footer (`PatientMedHub.tsx` — end-of-article slot only)
- **Files Added**:
  - `src/features/patient/components/partner/SponsoredPartnerCard.tsx`
  - `src/features/patient/components/partner/partnerCatalog.ts`
  - `src/features/patient/components/partner/partnerCatalog.test.ts`
  - `src/features/patient/components/partner/index.ts`
- **Files Modified**:
  - `src/features/booking/components/consultation/FindingStep.tsx`
  - `src/features/patient/components/homepage/PatientHome.tsx`
  - `src/features/booking/components/consultation/CompletedStep.tsx`
  - `src/features/patient/components/health/PatientMedicinesTab.tsx`
  - `src/features/patient/components/health/PatientMedHub.tsx`
- **Design Intent**:
  - Introduces Grab/Uber-style native partner cards in high-dwell, low-friction patient moments while keeping emergencies, intake, payment, active consult rooms, clinical documents, and the Doctor Portal 100% ad-free.
  - Enforces clinical separation: explicit `"Sponsored · Partner"` / `"Partner service · Optional"` badges, calm outlined secondary buttons (never `--action-primary` solid teal or `--danger-*` red), 1-tap `sessionStorage` dismiss, zero layout shift, and zero PHI targeting (RA 10173 compliant).
- **Device Optimization**: Mobile-first compact card with 40–44px touch targets, full dark-mode token support, and max 1 partner card per mobile viewport.
- **Tokens & Primitives Used**: `SponsoredPartnerCard`, `--folk-lagoon-*`, `--folk-coral-*`, `--folk-sun-*`, `--folk-teal-*`, `--surface-card`, `--surface-warm-soft`, `--border-subtle`.
- **Upstream Porting Notes**: Replace static entries in `partnerCatalog.ts` (or toggle `PARTNER_SLOTS_ENABLED`) when backend partner campaigns are ready; component call sites stay unchanged.

### [2026-12-13] Patient Live-Activity Bottom Dock & Mobile-First Consultation Modal

- **Target Route / Surface**: All signed-in `/patient/*` shell routes (whenever an active consultation is tracked in `activeConsultationStorage`).
- **Files Added**:
  - `src/features/patient/lib/activeConsultMeta.ts`
  - `src/features/patient/lib/activeConsultMeta.test.ts`
- **Files Modified**:
  - `src/features/patient/components/ActiveConsultationBanner.tsx`
  - `src/features/patient/components/PatientShell.tsx`
- **Design Intent**:
  - Replaced the cramped top sticky reminder bar (which truncated status text on narrow phones and only offered a single "Back to your consultation" link) with a Grab/Uber/Move It–inspired **floating bottom Live-Activity dock** positioned right in the mobile thumb zone above `NavBar` (and docked cleanly at bottom-right on desktop).
  - Tapping the dock expands a **mobile-first `ResponsiveSheet` modal** (`vaul` bottom drawer on mobile, centered dialog on desktop) featuring:
    - A 4-stop visual care route progress tracker (`Intake → Payment → Doctor → Live Room`) + live elapsed counter.
    - Stage-aware reassurance copy and doctor/service context.
    - A 2×2 quick-utility toolkit: **Message doctor** (`/patient/chat/[bookingId]`), **Meds & records** (`/patient/health`), **Booking details**, and **Emergency 911**.
    - Inline local pre-call readiness via `DeviceCheckButton` (camera & microphone test) for `room` and `waiting_queue` stages.
    - Safe dismiss (`Hide tracker for now`) tucked cleanly in the modal footer to prevent accidental dismissal.
- **Device Optimization**: Mobile-first thumb-zone dock (`bottom-[calc(env(safe-area-inset-bottom,0px)+5.25rem)]`), ≥ 44–48px touch targets, bottom sheet drawer on `< 1024px`, bottom-right floating dock + centered dialog on desktop.
- **Tokens & Primitives Used**: `ResponsiveSheet`, `FolkMosaicBand`, `DeviceCheckButton`, `--folk-teal-*`, `--folk-lagoon-*`, `--folk-coral-*`, `--folk-sun-*`, `--action-primary`, `--danger-*`, `animate-patient-rise`, `animate-choice-pop`.
- **Upstream Porting Notes**: No changes to `activeConsultationStorage.ts` contract, routes, or API hooks. Port `activeConsultMeta.ts`, `ActiveConsultationBanner.tsx`, and the updated `PatientShell.tsx` padding together.

### [2026-12-13] Filipino Folk-Geometric Aesthetic, Custom Milestone Motion & Dark-Mode Vector Illustrations

- **Target Route / Surface**:
  - **Patient Portal**: `/patient`, `/patient/health`, `/patient/booking/*`, intake wizard, lab result upload handoff, mobile bottom nav pill, desktop sidebar, shared headers.
  - **Auth**: `/signIn`, `/signUp`, `/confirm`, `/forgot-password`.
  - **Landing Page**: `/` (Hero crest, section mosaic dividers, How It Works tonal medallions, Footer crown).
  - **Doctor Portal (Subtle Touches Only)**: `DoctorCommandBar` top trim and `DoctorChatEmptyPane` empty state (dense clinical cockpit, triage queue, SOAP editor, and patient chart untouched).
- **Files Added**:
  - `src/components/primitives/FilipinoPattern/FolkMosaicBand.tsx`, `PartitionStamp.tsx`, `AuthFolkCanvas.tsx`, `index.ts`
  - `src/components/primitives/MotionMoments/OnboardingCompleteScene.tsx`, `IntakeProcessingScene.tsx`, `MedicalFileHandoffScene.tsx`, `index.ts`
  - `src/lib/motion/patientReveal.ts`, `src/lib/motion/patientReveal.test.ts`
  - `public/illustrations/patient/{home-welcome,consult-complete,booking-confirmed,doctor-matched,no-records,no-medicines,no-doctors,care-guide,file-handoff,medical-history,onboarding-welcome}.svg`
  - `public/illustrations/shared/no-conversations.svg`
- **Files Modified**:
  - `src/styles/bayanhealth-tokens.css` (Filipino folk-geometric accent ramps: Coral-Terracotta, Lagoon Blue, Sun Gold extension, sparing Bougainvillea Berry, paired light & `.dark` semantic surfaces, `--ease-spring-calm`, `--stagger-step`)
  - `src/app/globals.css` (Compositor-only milestone & micro-interaction keyframes + `prefers-reduced-motion: reduce` counterparts + brand `::selection` / `caret-color`)
  - `src/components/primitives/Illustration/registry.ts`, `Illustration.tsx` (12 dark-mode-native transparent SVGs via Figma AI + softened dark-mode plate for remaining legacy WebPs)
  - `src/features/patient/components/PatientPageHeader.tsx`, `NavBar.tsx`, `homepage/PatientHome.tsx`, `homepage/LabResultUploadButton.tsx`, `health/MyMedicalHistoryCard.tsx`, `health/PatientRecordsTab.tsx`
  - `src/components/layout/FloatingSidebar.tsx`
  - `src/features/booking/components/consultation/intake/AuthenticatedIntakeForm.tsx`, `IntakeChoice.tsx`, `CompletedStep.tsx`
  - `src/app/(auth)/layout.tsx`, `src/app/(auth)/confirm/page.tsx`, `src/features/authentication/components/SignUpProgress.tsx`
  - `src/app/page.tsx`, `src/components/blocks/landing/HeroSection.tsx`, `HowItWorksSection.tsx`, `FooterSection.tsx`
  - `src/features/doctor/components/homepage/DoctorCommandBar.tsx`, `chat/DoctorChatEmptyPane.tsx`
- **Design Intent**:
  - Restored `master` (`c6c82da`) onto `dev` first so versioned Past Medical History, 3-minute post-consult follow-up chat, safety validations, and motion guards are intact without any `ui-masteroverhaul` visual changes.
  - Kept Brand Navy (`#074972`), Bayan Teal (`#18a58c` / AA CTA `#13846f`), and Warm Cream (`#f9f4dd`/`#f3eac5`) dominant (~80%), while weaving balanced Filipino folk-geometric patterns (*Araw* sunbursts, *Alon* sea waves, *Sampaguita* floral geometry, *Dahon* chevrons, *Banderitas* diamonds — strictly avoiding IPRA-protected indigenous motifs) and warm secondary accents (Coral-Terracotta, Sun Marigold, Lagoon Blue) across headers, service tiles, auth artwork, and landing dividers.
  - Added three custom choreographed vector milestone animations: **OnboardingCompleteScene** (*Araw* sunburst & *banderitas* bloom after email confirmation), **IntakeProcessingScene** (2×2 Filipino partition tile weave snapping into a sealed Care Brief on intake submit), and **MedicalFileHandoffScene** (clinical document gliding into a Care Folder and stamping with a gold *Araw* seal on lab upload / care kit handoff).
  - Elevated everyday patient micro-animations: session-aware staggered entrances (`usePlayOnce`), tactile press/hover elevation on service tiles, active bottom-nav icon settle + gold indicator dot, `animate-choice-pop` on intake options & filters, and smooth accordion reveals in medical history and records.
  - Generated 12 dark-mode-native SVG spot illustrations (8 refreshed core Patient/Shared spots + 4 new spots: `care-guide`, `file-handoff`, `medical-history`, `onboarding-welcome`) in Figma (`9EbqE1fI8vfElcVu0QUQtG`).
- **Device Optimization**:
  - Mobile-first Patient experience preserved (≥ 48px touch targets, Safari-safe floating bottom pill, narrow top crown ribbon on auth mobile, zero horizontal overflow).
  - Desktop-first Doctor clinical cockpit density untouched.
- **Tokens & Primitives Used**: `--folk-coral-*`, `--folk-lagoon-*`, `--folk-sun-*`, `--folk-teal-*`, `--folk-navy-*`, `--folk-berry-*`, `--ease-spring-calm`, `FolkMosaicBand`, `PartitionStamp`, `AuthFolkCanvas`, `OnboardingCompleteScene`, `IntakeProcessingScene`, `MedicalFileHandoffScene`, `Illustration`.
- **Upstream Porting Notes**:
  - Port `bayanhealth-tokens.css`, `globals.css`, `src/components/primitives/FilipinoPattern/`, `src/components/primitives/MotionMoments/`, `src/components/primitives/Illustration/`, `src/lib/motion/patientReveal.ts`, and `public/illustrations/**/*.svg` together.
  - No API endpoints, Zod schemas, TanStack Query keys, or form field registrations were altered. All `motion-guard.test.ts` compositor and reduced-motion invariants remain strictly enforced.

### [2026-11-27] Post-consult: Resizable Patient Panel

The right-hand patient panel (intake, lab results, past medical history) was a fixed 17–21rem column. With the chart in it, doctors asked to make it wider than the SOAP column when they are reading history.

- **Target route**: `/doctor/post-consultation/id`, desktop only (1024px and up). Phones are unchanged; there the panel is a bottom sheet.
- **Behaviour**:
  - A **16px drag handle** replaces the grid gap between the SOAP column and the panel.
  - The handle is a 1px line that shows on hover, with a small grip that stays in view while the page scrolls.
  - Dragging left widens the panel.
  - **Limits**: the panel is at least 17rem (272px), and the default is 21rem (336px) as before. The SOAP column is never narrower than 30rem (480px); below that the Plan & documents deck clips.
  - **Double-click** resets the width.
  - The width is saved in this browser (`localStorage` `bh:post-consult:rail-width`), so it carries over to the next patient. It is re-clamped when the window resizes.
  - When the panel is collapsed, the handle is hidden.
- **Keyboard and screen readers**:
  - The handle is a focusable `role="separator"` with `aria-valuenow`, `aria-valuemin` and `aria-valuemax`.
  - ← widens and → narrows, by 32px (96px with Shift).
  - Home resets to the default; End goes to the widest allowed.
- **Files**:
  - `postConsultation/RailResizeHandle.tsx` (new): `useResizableRail()` and `RailResizeHandle`. The container ref is a callback ref, because the grid mounts only after the workspace loads.
  - `postConsultation/AssessmentFirstWorkspace.tsx`:
    - The expanded grid is now `lg:grid-cols-[minmax(0,1fr)_auto_var(--rail-w)] lg:gap-x-0`, with `--rail-w` set inline.
    - The handle is `order-2` and the rail wrapper is `order-3`.
    - The collapsed grid is unchanged.
- **Verified**:
  - `tsc` and `eslint` are clean.
  - In headless Chrome at 1850px, End widened the panel from 336px to 1322px, with the SOAP column held at 480px. The width persisted.

### [2026-11-27] Patient Chart: Versioned Past Medical History

**The problem.** At a first consultation the doctor has only the intake. At the second, they had nothing better: no record of what was learned last time. This entry adds a patient chart. It follows the clinic's two paper templates, the *Medical History Information Sheet* and the I–VIII *Medical History Template*.

- **First consult**: the chart is pre-filled from the intake. The doctor completes it in the call, then saves it as **version 1** after the call.
- **Later consults**: the doctor opens the latest version. They update what changed or mark sections reviewed, and save **v2, v3…**.
- **Saved versions** are read-only and can be compared.

> **New feature, approved by the user for this fork on 2026-11-27.** No API path, OpenAPI schema or generated type changed. The backend has no history API yet, so all data goes through **one seam file** (`features/consultation/lib/patientHistory/api.ts`). Demo bookings work end to end. Real bookings pre-fill from the intake and show a plain "needs a server update" reason in place of saving. See **Backend dependencies** below.

#### Research behind the layout

- **Separate history sections, each with "Mark as reviewed"**: Epic, PCC and Practice Fusion all keep Medical / Surgical / Family / Social history apart. Each section can be marked reviewed, which records a dated review even when nothing changed. CMS counts past, family and social history (PFSH) as a required history element, so "reviewed, no change" is real work that needs a timestamp.
  - University of Iowa Epic support, "History": https://epicsupport.sites.uiowa.edu/node/756
  - PCC Learn, "Family Medical History": https://learn.pcc.com/help/family-medical-history/
  - Practice Fusion, Social history: https://help.practicefusion.com/s/article/What-is-in-the-Social-history-section-on-the-patient-Summary
- **"Changed since you last looked"** spares a clinician from re-reading what they already reviewed. Sources: patent US20160132645, https://patents.justia.com/patent/20160132645, and Belden et al., *Inspired EHRs: Designing for Clinicians*, http://inspiredehrs.org/Inspired_EHRs_Designing_for_Clinicians.pdf.
- **History in a right-hand chart panel next to the note**: eClinicalWorks clinician guide, http://www.crossoverministry.org/wp-content/uploads/2019/02/FINAL-eClinicalWorks-Clinician-Training-Guide_SL-FINAL-2.pdf. This matches our call-room side panel and post-consult rail.

**How the research is applied:**
- Allergies come first in every view.
- Every section has a status in words: *From intake · confirm*, *Not reviewed today*, *Reviewed today*, *Updated today*, *Not recorded*.
- Saved versions record *Updated / Reviewed / Carried forward / Patient-reported / Not recorded* per section.
- A version picker, plus a **Changes since vN** toggle. A changed value shows the new value in bold, with "Was: ~~old~~" underneath. The section gets a solid 2px navy left rule and an "N changes" status. There is no color-only signal, no glow and no gradient.

#### Information architecture (both templates merged, in clinical reading order)

| Section | Fields | Filled from intake today |
|---|---|---|
| Allergies | Drug / other allergies with reaction; No known allergies; Latex yes/no | `allergies` (negative statements such as "NKDA" become *No known allergies*) |
| Demographics | DOB (with age), sex, address, nationality, occupation, marital status | `demographics.dateOfBirth`, `demographics.sex` |
| Past medical history | 29-condition checklist grouped by system (the sheet's list merged with the 12 contract conditions, reusing `KNOWN_CONDITION_LABELS`); cancer type; other; **maintenance medicines**; serious injuries / illnesses | `structuredMedicalHistory.knownConditions`, `.other`, `.currentMedications` (or legacy `medications`) |
| Surgical history | Operation · year · complication rows; No operations | `structuredMedicalHistory.details` (the intake's "surgery or hospital stay in the last 2 years" answer) |
| Family history | Condition × relative (mother, father, sibling, child, grandparent, other); other | – |
| Gynecologic history | G and TPAL, LMP, cycle interval and duration, contraceptive use. **Hidden for male patients only** | `reproductiveHealth.lastMenstrualPeriod` |
| Social history | Tobacco never/former/current with packs/day × years, giving **pack-years (computed)**; alcohol; other substances; sexual history (active, partners, contraception); lives alone | – |

The template's *chief complaint*, *present history* and *review of systems* belong to the visit, not the chart. They stay in the Intake tab and the SOAP note and are not versioned.

**Returning patients.** When today's intake disagrees with the latest version, the section shows an attention line, for example "Intake today lists: Sulfa drugs", "New on intake: Asthma", or "LMP on intake today: 10 Nov 2026". A new allergy is never buried under a carried-forward chart.

#### Layout per platform

**Doctor, desktop (1024px and up): dense clinical cockpit**
- The panel adapts to its **container**, not the viewport (`@container`). The same component sits in a 21rem rail, a ~36rem call tab and a 42rem drawer.
- Rows are two-column `dl` lists (label / value) at 13px with 1px dividers. Controls are 32px.
- Every section is open. *Edit* expands that section's editor in place, one at a time, and *Done* closes it.

**Doctor, phone and tablet (below 1024px)**
- Each section collapses to a **48px** header row, and one opens at a time.
- Every control is 48px with 16px text, so iOS never zooms.
- The version picker is a native `<select>`, so the phone opens its own OS picker. This replaces the planned bottom sheet: it needs no extra layer and is easy to reach with the thumb.
- Save sits in a sticky footer above the safe-area inset.

**Patient (phone first, read-only)**
- One 48px row per section that opens in place, with 16px text.
- Plain words: "2 pregnancies, 2 living children" instead of G/TPAL. No pack-years.
- "Updated 14 August 2026 by Dr. …"
- "Something wrong or missing? Tell your doctor at your next consultation."
- No editing, per the intake-content rule: this fork adds no new patient questions.

#### Where it appears

1. **Doctor queue, once a booking is accepted** (`/doctor`)
   - Ready rows get a chip: **"New patient · no chart"** or **"Chart v2 · 14 Aug"** (`StatusText`).
   - The "View intake" drawer is now two tabs: **Intake | Past medical history**. The history tab is read-only and opens on the latest version with **Changes from the previous version** switched on.
   - On a first consult, the history tab says the chart is built in the call and saved as version 1 after it.
   - The **Active Encounter** card (a just-accepted on-demand patient) gets the same chip, plus a **View intake** button that opens the same drawer.
2. **During the call** (`/consultation/room/{bookingId}`)
   - The doctor side panel has a fourth tab, **Past medical history**. The label shortens to "Past history" up to xl, and to "History" on phones. It sits after Intake.
   - The tab is `keepMounted`, so an open editor survives a tab switch.
   - The tab is editable. The draft autosaves to this device (`localStorage` `bh:pmh-draft:<bookingId>`) and survives a reload.
   - Its footer says the chart is saved as version N from the post-consult workspace.
   - **Phone tab bar**: with four tabs, the tab icons hide below `sm`. The Expand / Show video toggle becomes a 44px icon-only button; its label stays for screen readers. Without this, "Chat" slid under the toggle at 390px.
3. **Post-consult side panel** (`/doctor/post-consultation/id`)
   - In the rail, under Lab results, there is an open-by-default **Past medical history** disclosure. It shows the in-call draft with **Save as version N**.
   - Save opens a `ResponsiveSheet` that lists each section's status. It states how many sections were not reviewed today, which are saved as *Carried forward*. It warns when sections are still as the patient entered them, which are saved as *Patient-reported*.
   - After a save, the meta line reads "Saved as vN for this consultation. Only save again if something changed", so the doctor does not create an accidental extra version.
   - The collapsed rail shows a second vertical label, **History**, plus "Draft" while a draft is unsaved.
   - On a phone (where the rail is hidden), a **History** pill sits next to the Intake pill in the header. It has an attention dot while a draft is unsaved and opens the same panel in the existing bottom modal.
   - The **Finish** sheet adds one line under the final record: "Past medical history: draft not saved". It is a reminder, not a gate.
4. **Patient Health → Overview** (`/patient/health`)
   - A **My medical history** card sits under Health identity.
   - With nothing saved, the card reads: "Your doctor fills this in with you during a consultation. Once it is saved, you can read it here."

#### Files

- **New, pure logic** (`src/features/consultation/lib/patientHistory/`):
  - `types.ts`: the chart shape, `HistoryVersion`, `HistoryDraft`, section states.
  - `labels.ts`: section titles (doctor and patient), the condition list grouped by system, relatives, status wording and tones.
  - `model.ts`: `emptyHistory`, `historyFromIntake`, `packYears`, `sectionRows` (`doctor` | `patient` wording), `startDraft`, `draftSectionState`, `versionSectionStates`, `intakeNotes`, `visibleSections`.
  - `diff.ts`: `diffSection`, `diffHistory`, `countChanges`.
  - `api.ts`: **the backend seam**. Covers `fetchPatientHistory`, `savePatientHistoryVersion` and `fetchMyPatientHistory`.
  - `demo.ts`: seeded charts.
    - Ramon (`demo-sch-ramon`) has v1 (Mar) and v2 (Aug). v2 adds an amlodipine allergy, changes metformin and adds high cholesterol.
    - Maria (`demo`, `preview`, `demo-active-encounter`) has v1 with gynecologic history.
    - Manuel (`demo-req-manuel`) is a first consult with no chart.
  - `draftStore.ts`: the per-booking draft in `localStorage`, with a listener set so two panels on one page stay in step.
  - `model.test.ts`: 16 vitest cases covering the intake mapping, NKDA handling, pack-years, G/TPAL wording, the diff (including a removed operation), draft states and intake notes.
- **New hook**: `features/consultation/hooks/usePatientHistory.ts`. It exports:
  - `usePatientHistory`: the draft, saved versions, the intake, the actions and save;
  - `usePatientHistoryRecord`: read-only;
  - `useHasHistoryDraft`.
- **New components** (`features/consultation/components/patientHistory/`):
  - `PatientHistoryPanel.tsx`: modes `read` | `edit`, with `saveEnabled`.
  - `HistoryEditors.tsx`: one editor per section.
  - `HistoryStatusChip.tsx`
  - `PatientHistoryRailSection.tsx`
- **Patient side**: `features/patient/components/health/MyMedicalHistoryCard.tsx` (new). Mounted in `HealthOverviewTab.tsx`.
- **Dev-only preview**: `app/redesign/patient-chart/page.tsx` and `patientHistory/PatientChartPreview.tsx`. They show the queue chip and drawer tab for Ramon (returning, v1 → v2) and Manuel (first consult), because the live queue only lists backend bookings. Like `/redesign/diagnoses`, the page returns `notFound()` in production.
- **Modified**:
  - `components/consultation/DoctorClinicalCompanionSuite.tsx`: fourth tab.
  - `features/doctor/components/homepage/DoctorPatientQueue.tsx`:
    - `QueueRowShell` gains an optional `meta` slot.
    - The ready row shows the chip.
    - `ViewIntakeDrawer` is exported, gains `triggerClassName`, and shows the Intake | Past medical history tabs.
  - `features/doctor/components/homepage/ActiveEncounterCommandCenter.tsx`: chip and drawer.
  - `features/consultation/components/postConsultation/PatientRail.tsx`:
    - The history section.
    - The collapsed "History" label.
    - A new `doctorName` prop.
  - `features/consultation/components/postConsultation/AssessmentFirstWorkspace.tsx`:
    - The phone History pill and its bottom modal.
    - `doctorName` passed to the rail.
    - The Finish-sheet reminder, which reads `bookingId` from the URL.

#### Verified

- `tsc --noEmit` is clean. `eslint` is clean on the changed files, apart from two existing warnings in `AssessmentFirstWorkspace.tsx` that this change did not touch.
- `vitest`: 105 tests pass, 16 of them new.
- Headless Chrome over CDP:
  - Desktop (1440px) and phone (390px, touch emulation).
  - **Call room**: History tab, editing Social history.
  - **Post-consult rail**: Mark reviewed, then Save → confirm → v2. The picker lists v2 and v1, and the toast reads "Chart saved as version 2".
  - **Post-consult on a phone**: the History pill opens the sheet.
  - **Queue preview**: the chip and the v1 → v2 diff.
  - **Patient card on a phone** (`?chartPreview=maria`).
  - No console errors.
- **Not seen**: the live doctor queue with real bookings (it needs a backend session), and dark mode.

#### Upstream porting notes

- Port the `patientHistory` lib and components as they are. Only `api.ts` needs to change once the backend exists.
- All three doctor surfaces key the chart by **`bookingId`**, because none of them holds a `patientId` today. The backend resolves the patient and checks that the caller is the assigned doctor.
- The `chartPreview` query parameter on `/patient/health` only works in development. It shows the patient card with a demo chart (`?chartPreview=ramon`) and is ignored in production.
- Statuses reuse `StatusText`. Confirmations reuse `ResponsiveSheet`. No new tokens were added.

#### Backend dependencies (not doable in this UI fork)

1. **Patient history store with versions** (append-only). Proposed endpoints:
   - `GET /v1/bookings/{bookingId}/patient-history` returns `{ versions: HistoryVersion[] }`. It is for the assigned doctor only.
   - `POST /v1/bookings/{bookingId}/patient-history/versions` takes `{ data, sections }` and returns a `HistoryVersion`. The server stamps `version`, `savedAt` and `savedBy`.
   - `GET /v1/patients/me/history` returns `{ versions }` for the patient (read-only). The client may show the latest version only.
   - Shape: see `features/consultation/lib/patientHistory/types.ts`.
2. **Concurrency**: reject a save whose base version is not the latest (409), so two doctors cannot fork the chart. The UI already treats a draft based on an older version as stale.
3. **Optional**: an `intake` → chart prefill on the server, so the patient's own record and the doctor's first draft agree.

---

> Earlier V4 entries remain in [`CHANGELOG_UI_V4.md`](./CHANGELOG_UI_V4.md).
