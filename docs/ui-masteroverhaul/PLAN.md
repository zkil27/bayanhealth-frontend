# BayanHealth UI Master Overhaul (`ui-masteroverhaul`) — Master Plan & AI Handover

> **Status**: Planning / Ready for Phase 0 Execution  
> **Target Branch**: `ui-masteroverhaul`  
> **Role**: Pure UI/UX Redesign & Design System Unification (see `AGENTS.md`, `UI_UX_AGENT.md`, `UI_HANDOFF.md`)

---

## 1. Strategic Grounding: "Quiet Clinical Authority"

BayanHealth is a Philippine clinical care-loop platform serving **patients across a wide age range (18–85+)**—often sick, anxious, presbyopic, or on mid-range mobile devices—and **licensed Philippine physicians (26–70+)** ranging from fast mobile-native residents to senior clinic attendings who expect immediate workstation familiarity.

Across five rapid MVP iterations (`CHANGELOG_UI.md` through `CHANGELOG_UI_V5.md`), the frontend accumulated **five competing visual dialects**, an unlayered CSS radius hijack that turned standard `12px` cards into `32px` bubbles, multi-layered cream-on-cream card nesting with zero tonal depth, asymmetric layout math that simultaneously crowds content and leaves half of wide screens empty, and information crowding in the clinical workspace.

This overhaul replaces fragmented styling, bento habits, and pillow radii with a single, enduring design system (**"Quiet Clinical Authority"**) while preserving **100% of BayanHealth's core clinical principles, backend contracts, `631` `data-slot="..."` test selectors, and validated Nov 2026 doctor-pilot wins** (Assessment-first CDS gate, 2-second `HoldToReleaseButton`, `.bh-paper` print scope, AA-safe `--teal-750` `#13846f`, English-only UI copy, safety hard-stops, and versioned patient history).

---

## 2. Deep HCI, Clinical UX & UI Fundamentals

| Pillar | HCI / Clinical Principle | Exact Failure in Current UI | Master Overhaul Rule |
| :--- | :--- | :--- | :--- |
| **Elevation Physics** | **Two-Surface Hierarchy & Concentric Radii** *(Stripe / Linear / HIG)*: Restrict screens to Level 0 Canvas (cool neutral ground) and Level 1 Surface (pure white card + `1px` border). Nested curves obey `R_inner = max(4px, R_outer - padding)`. | Signed-in shells stack warm cream `.bg-satin` (`#f9f4dd`) 3× under `#fefdfb` off-white cards with yellow-cream shadows (`0` luminance contrast) + nest 3–4 cards deep with inverted radii (`32px` inner boxes inside `16px` outer cards). | Signed-in portals use cool mineral `--surface-canvas` (`#f5f7f8` light / `#0b1117` dark); cards use pure `#ffffff` (`#151d26` dark) + crisp `1px` border + subtle neutral shadow. Zero cards-inside-cards—inner grouping uses Gestalt spacing and `1px` `divide-y` rules. |
| **Perceptual Grouping** | **Gestalt Proximity & Proportion** *(Wertheimer; NN/G)*: Related items group via tight internal spacing (`6px–8px`) vs. generous section intervals (`24px–32px`), without boxing every field. | Containers box every single symptom/vital while `PatientShell` pins narrow pages hard-left (leaving 50%+ of desktop monitors blank), stretches wide pages across `1600px+`, and adds double `6rem` (`192px`) bottom padding + double `px-4` mobile gutters (`296px` crushed cards). | Dock sidebars cleanly in-flow; center content inside `<main>` (`max-w-3xl` focused / `max-w-5xl` operational); own safe-area bottom padding once at the shell; hug actual content height instead of `h-full flex-1` hollow boxes. |
| **Clinical Cognitive Load** | **Visual Crowding & Hick's Law** *(Dr. Jeff Belden, Inspired EHRs)*: Peripheral flankers cause visual crowding; showing 14 open panels and 20+ colored pills forces foveal hunting and decision fatigue. | Desktop Post-Consult opens `S`, `O`, `A`, `P`, `Labs`, all 7 PMH sections, and `PatientDetails` simultaneously (`~14` open blocks, allergies repeated 4×, 3 solid primary teal CTAs visible at once). | **Focus-and-Context Collapse**: Only the active clinical step (`Review` → `Assess` → `Deliver`) expands full-open; other steps compress into 1-line scannable summaries. Convert `PatientRail` into `Intake \| Chart \| Labs` tabs. Max 1 primary solid CTA per region. |
| **Wide-Age Accessibility (18–85+)** | **Presbyopia Acuity, Fitts's Law & Explicit Affordances** *(NHS Service Manual; WCAG 2.2 AA; NN/G Seniors)*: Aging eyes lose close focus and contrast; mild tremor penalizes `<44px` targets and wheel-scroll pickers; icon-only controls cause anxiety. | `Input`/`Button` default to `32px` (`h-8`); `ConsultationRoom` uses `9px` labels; `SignUpFlow` clips on zoom/keyboard (`overflow-hidden`); `ReadyQueueRow` hides `"View intake"` behind a `28px` `<Eye>` icon; Sign-Up uses a `36px` 1910–2026 scroll-wheel DOB trap. | **Patient**: `≥16px` body/inputs, `48px–56px` targets with `≥8px` gap, 3-box `Day / Month / Year` DOB, explicit text labels.<br>**Doctor**: `≥12px` label floor, `14px–15px` `tabular-nums` values, `36px–40px` (`48px` mobile) labelled controls + hotkeys. |

---

## 3. Root-Cause Audit: The 5 Smoking Guns Found in Code

1. **Global Unlayered Radius Hijack & Inversion** (`src/styles/bayanhealth-tokens.css:527-548` + `src/app/globals.css:7`):
   - `bayanhealth-tokens.css` is imported unlayered, overriding Tailwind's `@layer theme` globally: `rounded-lg` renders `24px` (expected `8px`), `rounded-xl` renders `32px` (expected `12px`), while `rounded-2xl` stays `16px`.
   - `src/features/doctor/components/homepage/queueCard.ts:18` comments *"`rounded-xl`, 12px: for tiles nested inside a card"* while CSS paints `32px`—plus `--radius-card: 26px`, `--radius-canvas: 28px`, and `316` `rounded-full` / `--radius-pill` usages across `src/`.
2. **Five Competing Developer Dialects & Split Token Brain**:
   - **Dialect A (Base shadcn OKLCH)**: `globals.css:101-102` pairs bright `#18a58c` teal with dark-navy text (`Button variant="default"`, `32px` `h-8` controls) on `/verify`, `/confirm`, `/intake/[token]`, `/admin`, `DoctorBooking`, and `ProfileContent`.
   - **Dialect B (`redesign/primitives.tsx`)**: `26px` cards, cream shadows, hover-lifting `-translate-y-0.5` `BrandButton`—imported by 11+ live Patient, Auth, and Doctor files despite living under `redesign/`.
   - **Dialect C (`BrandUI.tsx` & Questionnaire-v2)**: Crisp `12px` flat clinical cards and press-sinking `BrandCtaButton` (`AuthenticatedIntakeForm`).
   - **Dialect D (Editorial Landing)**: `HowItWorksSection.tsx:24` sets white text on `#18a58c` (`3.09:1` WCAG AA failure), and `LandingHeader.tsx:24-63` has no "Sign in" button anywhere on `/`.
   - **Dialect E (Raw Tailwind Leaks)**: Hardcoded `amber-*`, `slate-*`, `rose-*`, `emerald-*`, `indigo-*` in `PatientHome.tsx:681-705`, `PatientIntakeReferenceTab.tsx:152-438`, `CompletedConsultations.tsx:379`, `PersonDataSection.tsx:504-917`, and `admin/routes/page.tsx:446-512`.
3. **Unused `--surface-canvas` & Broken Shell Geometry**:
   - `bayanhealth-tokens.css:106-110` defines `--surface-canvas: #f8faf9`, yet `PatientShell` never uses it, stacking `.bg-satin` cream 3× instead.
   - `PatientShell.tsx:23` uses `fixed left-4 top-3 bottom-3 z-30 w-60`, overlapping `PatientPageHeader.tsx:32` on desktop and forcing `PatientPage.tsx:36-41` into asymmetric `lg:mx-0 lg:pl-[18rem]` math + duplicate `6rem` bottom padding.
4. **Post-Consultation & Live Room Visual Crowding**:
   - `AssessmentFirstWorkspace.tsx:1402-1406` + `PatientRail.tsx:118-126` + `PatientHistoryPanel.tsx:127` expand ~14 blocks at once, repeat allergies 4× and vitals 2×, show 3 competing solid teal CTAs, and render 20+ colorful status pills + 14 `Mark reviewed`/`Edit` buttons simultaneously.
   - `ConsultationRoom.tsx:605` mislabels its button `"End Consultation & Release"` (ending a call never releases documents), and `ConsultationVideo.tsx:649-687` paints both `Muted` and `Leave` destructive `bg-rose-600`.
5. **Broken Patient & Auth Affordances**:
   - `AuthBox.tsx:31` & `SignUpFlow.tsx:118` lock sign-up to `h-[660px] overflow-hidden`, clipping inputs when the mobile keyboard opens or OS text zoom is `125%+`.
   - `SignUpProfile.tsx` collects 6 fields in Step 3 and `useSignUpStore.ts:145-148` immediately wipes them on `signUp()`.
   - `PasswordInputToggle.tsx:32-35` uses `onMouseDown` with no `onClick` (broken for keyboard users).
   - `PatientHome.tsx:53-102` shows 8 identical bento tiles (4 linking to the exact same URL), a symptom search dropdown (`L301`) that throws away the chosen symptom, and a fake notification bell (`L257`) that just links to `/patient/health`, while burying `PendingLabOrders` inside `/patient/health`.

---

## 4. Keep vs. Remove / Simplify Audit Ledger

| Surface | Keep (High-Value Wins) | Remove / Simplify / Replace |
| :--- | :--- | :--- |
| **Tokens & Primitives** | Brand Navy (`#074972`), AA-safe Teal (`#13846f`), Cream/Off-White public warmth, Violet AI provenance (`--ai-*`), `.bh-paper` print scope, `StatusText` (icon + words), reduced-motion system. | Fix unlayered radius hijack (`4px / 6px / 8px / 12px / 16px`); unify `globals.css` + `bayanhealth-tokens.css`; merge 5 button components → 1 `ui/button.tsx`, 5 modal systems → `ResponsiveSheet` / `Dialog`, 3 tab systems → `ui/tabs.tsx`; replace `NumberTicker` elastic bounce with clean `tabular-nums`. |
| **Post-Consult & Consult Room** | Full-viewport clinical chrome, `Review → Assess → Deliver` stepper, Assessment-first CDS gate, `DeliverablesDeck` checklist + `↑`/`↓`/`E`/`S` hotkeys, `RailResizeHandle`, 2s `HoldToReleaseButton`, specimen Sign & Release sheet, 3-min follow-up chat, `RoomSafetyStrip`. | Auto-collapse non-active SOAP phases into 1-line summaries (`border-l-3` accent on active phase); convert `PatientRail` into `Intake \| Chart \| Labs` tabs; eliminate 4× allergy & 2× vital duplication; calm 7 PMH pill badges + 14 buttons; flatten nested `PlanView` sub-cards into `divide-y` sections; rename `"End Consultation & Release"` → `"End Consultation"`; separate `Muted` color from red `Leave`. |
| **Doctor Portal** | Single On-Duty switch, `ActiveEncounterCommandCenter`, `ScheduleCollisionBanner`, `NoShowControl` 10-min gate, Calendar `D`/`W`/`M`/`T` shortcuts. | Replace floating `28px` sidebar island + 4-layer nested slabs with docked full-height rail + consistent top header; convert puffy queue & history cards into tabular clinical rows with explicit text+icon buttons (`Intake`, `No-show`); remove fake non-clickable 7-day calendar strip, `h-full` empty box stretching, and duplicate `DoctorProfileView` tab bar. |
| **Patient, Booking & Intake** | Questionnaire-v2 (`AuthenticatedIntakeForm`, Page-1 safety hard-stop, GOV.UK 3-box DOB, never-disabled `Continue` with plain reason), honest elapsed wait timer, 2-min cancel grace timer, Safari-safe bottom nav. | Replace `PatientHome` 8-tile bento grid, fake bell, and broken symptom search with focused Primary Care Cards (*Consult Now* / *Schedule*), Active Care + surfaced `PendingLabOrders` prompt, and `48px+` care rows; fix `SignUpFlow` `overflow-hidden` clipping, wheel-scroll DOB trap, legacy `/intake/[token]` styling, unlabelled `28px` profile `<Pencil>` button, and missing mobile sign-out confirmation. |
| **Dead Code & Assets** | 17 mounted + 11 unmounted cohesive Navy/Teal WebP illustrations in `public/illustrations/`; 9 `.webp` landing photos in `public/landing/`. | Delete dead `GoToTopFAB.tsx`, `TrustSection.tsx`, `ToastForTesting.tsx`, unreachable `235`-line doctor sign-up branch, stale Taglish `/redesign` static mockups (`13` files), and `~73 MB` of unreferenced `public/branding/*` & raw MP4 bloat *(keeping `TapFeedBack.tsx` unmounted on disk per `motion-guard.test.ts`)*. |

---

## 5. Phased Execution Plan & Multi-AI Continuity System

### Phase 0 — Branch Setup & Persistent AI Handover Docs
- Create git branch `ui-masteroverhaul`.
- Create root `DESIGN.md` ("Quiet Clinical Authority" visual contract, token map, concentric radius rules, Patient vs. Doctor density specs) and `docs/ui-masteroverhaul/` (`README.md`, `01-HCI-RESEARCH-AND-PRINCIPLES.md`, `02-AUDIT-KEEP-REMOVE-LEDGER.md`, `03-PHASE-TRACKER.md`, `04-CUSTOM-ARTWORK-PROMPTS.md`).

### Phase 1 — Unified Tokens, Geometry Reset & Core Primitives
- Fix `src/styles/bayanhealth-tokens.css` & `src/app/globals.css`: restore `4px / 6px / 8px / 12px / 16px` radii, `--surface-canvas: #f5f7f8` vs `#ffffff` cards, `--teal-750` AA `--surface-inverse`, neutral shadows, decoupled patient care tint vs. doctor AI violet.
- Unify `src/components/ui/button.tsx`, `input.tsx` (`44px–48px`, `16px` mobile text), `card.tsx`, `sheet.tsx`/`dialog.tsx` (`44px` close hit areas), `PasswordInputToggle.tsx`, `CopySpan.tsx`, `NumberTicker.tsx`, extract live primitives from `redesign/primitives.tsx` into `src/components/ui/`, and register the 11 unmounted illustrations in `src/components/primitives/Illustration/registry.ts`.

### Phase 2 — App Shells, Docked Navigation Rails & Container Proportions
- Scope `.bg-satin` to public marketing routes only; move `PatientShell` and `DoctorLayout` onto `--surface-canvas` with docked left rails, centered `max-w-3xl` / `max-w-5xl` content containers, consistent `/doctor/*` headers, single bottom-nav clearance, and crisp mobile bottom docks.

### Phase 3 — Post-Consultation Hierarchy & Live Consultation Room
- Progressive focus-and-context SOAP collapse, tabbed `PatientRail` (`Intake | Chart | Labs`), de-duplicated allergies/vitals, single primary CTA rule, flattened `PlanView` sections, `"End Consultation"` rename, resizable room companion + inline intake summary above `Notes`, and safe video mute vs. leave button colors.

### Phase 4 — Doctor Workstation (`DoctorHome`, Tabular Queue, History, Schedule, KYC, Profile)
- Flatten 4-layer slabs, tabularize `DoctorPatientQueue` & `CompletedConsultations` with explicit text+icon actions and `ResponsiveSheet` drawers, remove non-clickable week strip & `h-full` stretching, and remove duplicate `DoctorProfileView` tabs.

### Phase 5 — Patient Portal, Booking, Intake & Health Accessibility Overhaul
- Redesign `PatientHome` (Active Care + surfaced `PendingLabOrders` + *Consult Now / Book Later* + real service links + `48px+` rows), unify `BookingWizard` & `/intake/[token]`, flatten `HealthOverview` / `PatientRecords` / `Profile` card nesting, lift prescription/record actions to `44px–48px`, replace wheel DOB with 3-box `Day / Month / Year`, and add mobile sign-out confirmation.

### Phase 6 — Auth, Public Landing, Verify, Admin & Final Debloat
- Fix `AuthBox`/`SignUpFlow` scroll clipping, bring `/confirm` into `AuthBox`, add visible `Sign in` to `LandingHeader`/`LandingMobileMenu`, fix `HowItWorksSection` AA contrast & switch Landing to `.webp`, polish `/verify` & `/admin` (`UrgentCasesPanel` first, clear sign-out, strip `/admin/routes` gradients), delete dead files/`~73 MB` bloat, and run full desktop/mobile light/dark verification.

---

## 6. Custom Artwork Prompts (Matched to `docs/illustrations/contact_sheet.png`)

1. **Calm Clinical Waiting Room (`640×360` `16:9` — optional replacement for shaded `WaitingJeepney` MP4)**:
   > `Flat editorial vector spot illustration on a transparent background, clean uniform 2.5px monoline outlines in deep navy (#074972), limited flat color fills using Bayan teal (#18a58c), soft mint (#c8f4ea), warm cream (#f3eac5), and off-white (#fefdfb). A calm, reassuring scene of a middle-aged Filipino patient sitting comfortably by a sunny window with a cup of warm tea and a smartphone resting beside a small potted plant, while a subtle stethoscope emblem in a clean card floats nearby indicating a doctor reviewing their chart. Dignified, minimal geometric details, zero gradients, zero drop shadows, zero text or letters, generous negative space.`
2. **Restricted / No Access (`400×300` `4:3` — replaces `448×811` portrait `shared/no-access.webp`)**:
   > `Minimal flat clinical vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline linework, flat fills exclusively in Bayan teal (#18a58c), soft mint (#e6faf5), and warm cream (#f3eac5). A clean medical clipboard with a simple keyhole shield badge in the center and a folded stethoscope beside it, composed horizontally in a balanced 4:3 frame. Calm, trustworthy, non-alarming, zero red warning triangles, zero gradients, zero shadows, zero text.`
3. **Pending Lab Upload (`288×220` — for Patient Home / Care Plan lab upload prompt)**:
   > `Flat vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline strokes, flat fills in Bayan teal (#18a58c), soft mint (#c8f4ea), and warm cream (#f3eac5). A clean smartphone gently framing a crisp paper laboratory test sheet with an upward teal arrow badge, resting flat and uncluttered. Approachable for elderly and young users alike, minimal shapes, zero gradients, zero shadows, zero text.`
4. **Empty Medical Chart (`288×220` — for Patient Health `MyMedicalHistoryCard` empty state)**:
   > `Flat vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline outlines, flat fills in Bayan teal (#18a58c), soft navy tint (#e5f0f7), and warm cream (#f3eac5). An open structured medical folder with neat horizontal ruled lines and a small teal heart-rate bookmark tab on the side. Crisp, calm, clinical warmth, zero gradients, zero 3D shading, zero text.`

---

## 7. Verification Gates (Run After Every Phase)

```powershell
npm run typecheck
npm run lint
npm run test
npm run build
node scripts/generate-cds-call-manifest.mjs --check
.\.agents\skills\impeccable\scripts\impeccable.cmd detect --json src
```
- Preserve all `631` `data-slot="..."` attributes.
- Zero hardcoded Tailwind palette/hex leaks outside `.bh-paper`.
- `≥4.5:1` WCAG AA contrast on all `:root`/`.dark` token pairs.
- Log every UI change in `CHANGELOG_UI_V5.md` and update `docs/ui-masteroverhaul/03-PHASE-TRACKER.md`.
