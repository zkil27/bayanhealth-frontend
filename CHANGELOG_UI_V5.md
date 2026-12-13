# BayanHealth UI/UX Changelog (V5)

All design, layout, styling, and UX modifications made in this fork must be logged here.
This document is the active single source of truth for the **upstream AI agent** that will synchronize and apply these UI improvements to the main repository. It supersedes [`CHANGELOG_UI_V4.md`](./CHANGELOG_UI_V4.md), [`CHANGELOG_UI_V3.md`](./CHANGELOG_UI_V3.md), [`CHANGELOG_UI_V2.md`](./CHANGELOG_UI_V2.md) and [`CHANGELOG_UI.md`](./CHANGELOG_UI.md).

> **Historical References**:
> - For UI changes logged between 2026-11-03 and 2026-11-23 (clinical pilot feedback, micro-interactions, post-consult follow-up), refer to [`CHANGELOG_UI_V4.md`](./CHANGELOG_UI_V4.md).
> - For 2026-10-01 to 2026-10-23, refer to [`CHANGELOG_UI_V3.md`](./CHANGELOG_UI_V3.md). For 2026-09-26 to 2026-10-01, refer to [`CHANGELOG_UI_V2.md`](./CHANGELOG_UI_V2.md). Earlier entries are in [`CHANGELOG_UI.md`](./CHANGELOG_UI.md).

V5 opens with the **patient chart**: a versioned "Past medical history" that the doctor builds at the first consultation and refers back to at every later one.

---

## Log Entries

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
