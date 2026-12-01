# 02 · Audit Ledger: Keep vs. Remove / Simplify

The "Keep" column is protected: an overhaul change that breaks any of these is a regression. The "Remove / Simplify" column is the work list. Status is updated in [`03-PHASE-TRACKER.md`](./03-PHASE-TRACKER.md).

## Protected everywhere

- All 631 `data-slot="..."` attributes, every `data-testid`, `id` and `{...register()}` binding.
- Assessment-first CDS gate, `scripts/generate-cds-call-manifest.mjs --check` passing.
- 2-second `HoldToReleaseButton` (no global transition rule may shorten it; guarded by `motion-guard.test.ts`).
- `.bh-paper` print scope and its light-pinned ramps.
- AA-safe `--teal-750` (#13846f) for white-label fills.
- English-only UI copy.
- Safety hard-stops (intake Page-1 red flags, `RoomSafetyStrip`).
- Versioned patient history (V5) and its single API seam.
- `TapFeedBack.tsx` stays on disk, unmounted (`motion-guard.test.ts`).

## Per surface

| Surface | Keep | Remove / Simplify / Replace | Phase |
| :--- | :--- | :--- | :--- |
| **Tokens** | Brand Navy, AA teal, cream for public pages, `--ai-*` violet, `--attention-*`, `--danger-*`, disabled tokens, motion tokens, reduced-motion block. | Fix `--radius-xs/sm/md/lg/xl` and brand radii (26–32px → 8–16px); neutral shadows; `--surface-canvas` #f5f7f8; `--surface-card` #ffffff; `--surface-inverse` → AA teal; map shadcn `--primary` to the AA teal with a white label; cool `--muted` / `--accent`. | 1 |
| **Primitives** | `ResponsiveSheet`, `StatusText`, `StickyActionBar`, `SuccessMark`, `Field`. | `ui/button.tsx` as the one button (default 36px, 8px corners, flat teal); `BrandButton` / `brandButtonClass` restyled to the same look; inputs 40px default; 44px close buttons on sheets and dialogs; `PasswordInput` toggle keyboard-operable; `CopySpan` a real button; `NumberTicker` without the elastic overshoot; register the 11 unregistered illustrations. | 1 |
| **Shells** | Safari-safe bottom nav, doctor on-duty switch. | `.bg-satin` only on public routes; `PatientShell` and doctor layout on canvas with a docked rail; centered `max-w-3xl` / `max-w-5xl`; single bottom clearance. | 2 |
| **Post-consult & room** | Full-viewport chrome, Review → Assess → Deliver stepper, CDS gate, `DeliverablesDeck` + hotkeys, `RailResizeHandle`, `HoldToReleaseButton`, Sign & Release sheet, 3-min follow-up chat, `RoomSafetyStrip`. | Collapse non-active SOAP phases; `PatientRail` tabs; de-duplicate allergies and vitals; calm history pills and buttons; flatten `PlanView`; rename "End Consultation & Release" → "End Consultation"; separate Muted from Leave colors. | 3 |
| **Doctor portal** | On-duty switch, `ActiveEncounterCommandCenter`, `ScheduleCollisionBanner`, `NoShowControl` 10-min gate, calendar shortcuts. | Flatten nested slabs; tabular queue and history rows with labelled actions; remove the non-clickable week strip and `h-full` stretching; remove the duplicate `DoctorProfileView` tab bar. | 4 |
| **Patient, booking, intake** | Questionnaire-v2 (`AuthenticatedIntakeForm`, safety hard-stop, 3-box DOB, never-disabled Continue), elapsed wait timer, 2-min cancel grace timer. | Replace the 8-tile bento home, fake bell and dead symptom search with focused care cards; surface `PendingLabOrders`; restyle `/intake/[token]`; flatten Health / Records / Profile nesting; 44–48px record actions; labelled profile edit; mobile sign-out confirmation. | 5 |
| **Auth, landing, verify, admin** | Password reset flow, sign-up handoff. | Remove `AuthBox` / `SignUpFlow` clipping; `/confirm` inside `AuthBox`; visible "Sign in" on the landing header and mobile menu; fix `HowItWorksSection` contrast; `/verify` and `/admin` polish (`UrgentCasesPanel` first, clear sign-out, no gradients on `/admin/routes`). | 6 |
| **Dead code & assets** | All mounted and unmounted illustrations; `public/landing/*.webp`. | Delete `GoToTopFAB.tsx`, `TrustSection.tsx`, `ToastForTesting.tsx` and other confirmed-unreferenced files; unreferenced `public/branding/*` and raw MP4s, after an import/reference check. Stale `/redesign` mockups only after confirming nothing live imports them. | 6 |
