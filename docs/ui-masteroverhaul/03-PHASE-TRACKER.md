# 03 · Phase Tracker

Update this file at the end of every phase: status, what changed, gate results, and anything left open. Detailed per-file notes go in [`CHANGELOG_UI_V5.md`](../../CHANGELOG_UI_V5.md).

**Branch:** `ui-masteroverhaul` (from `master` @ `c6c82da`).

## Baseline (2026-11-28, before any change)

| Gate | Result |
| :--- | :--- |
| `npm run typecheck` | pass |
| `npm run lint` | 0 errors, 245 warnings |
| `npm run test` | 14 files, 105 tests pass |
| `npm run build` | pass |
| `node scripts/generate-cds-call-manifest.mjs --check` | pass (1116 bundle files) |
| `data-slot="..."` count in `src/` | 631 |

## Decisions

| # | Question | Decision |
| :--- | :--- | :--- |
| 1 | Branch | `ui-masteroverhaul` |
| 2 | Button corners | 8px app controls, 10px on 44px+ patient controls; pill only for Landing CTAs (and chips, badges, avatars, switches) |
| 3 | Sign-Up Step 3 | B: keep and redesign with a 3-box Day / Month / Year DOB |
| 4 | Waiting room visual | Keep `WaitingJeepney` |

## Status

| Phase | Scope | Status |
| :--- | :--- | :--- |
| 0 | Branch, `DESIGN.md`, tracker docs | Done |
| 1 | Tokens, geometry reset, core primitives | Done |
| 2 | App shells, docked rails, containers | Done |
| 3 | Post-consult hierarchy, consultation room | Not started |
| 4 | Doctor workstation | Not started |
| 5 | Patient portal, booking, intake, health | Not started |
| 6 | Auth, landing, verify, admin, debloat | Not started |

## Phase 0 — Branch setup and handover docs

- Created branch `ui-masteroverhaul`.
- Added `DESIGN.md` (root) and `docs/ui-masteroverhaul/README.md`, `01-…`, `02-…`, `03-…`, `04-…`.
- **Finding recorded:** `rounded-lg` and `rounded-xl` are not hijacked in the compiled CSS (they compile to `var(--radius)` = 8px and `calc(var(--radius) + 4px)` = 12px via `@theme inline`). The hijack affects direct variable references (`rounded-(--radius-md)` 14px, `--radius-card` 26px, `--radius-canvas` 28px, `--radius-widget` 18px) and `rounded-xs` (6px). See `01-HCI-RESEARCH-AND-PRINCIPLES.md` §1.
- Gates: docs only, no code change.

## Phase 1 — Tokens, geometry reset, core primitives

- [x] Radius scale 4 / 4 / 6 / 8 / 12px for xs..xl; widget 8, card 12, canvas 16; new `--radius-control` 8 / `--radius-control-lg` 10.
- [x] Canvas #f5f7f8, white cards, cool sunken wells, AA `--surface-inverse`, neutral shadows.
- [x] shadcn `--primary` → AA action teal with white label; cool `--muted` / `--accent`; dark tokens read brand surfaces.
- [x] `ui/button.tsx` is the single button look (36px default, 8px, flat teal). `shape="pill"` removed from 70 app call sites in 14 files.
- [x] Inputs, input groups, selects 40px; card 12px + border + `--shadow-card`; 44px close hit areas.
- [x] Live primitives moved to `src/components/ui/brand.tsx`; 16 live importers repointed; `redesign/primitives.tsx` is preview-only.
- [x] `PasswordInput` keyboard toggle, `CopySpan` button, static `NumberTicker`, 11 illustrations registered.
- **Gates:** typecheck pass · lint 0 errors / 245 warnings · 105 tests pass · build pass · CDS manifest pass · `data-slot` 631.
- **Not done here (by design):** hand-rolled `rounded-full` buttons and raw palette classes inside feature files are handled in the phase that owns each surface.

## Phase 2 — App shells, docked rails, containers

- [x] Signed-in shells (patient, doctor, admin, consult room, post-consult) on `--surface-canvas`; `.bg-satin` left on `<body>` for public routes.
- [x] Patient and doctor rails docked in the flow, full height, 1px border; nav under the logo; soft-tint active item.
- [x] `patientPageClass` centred at `max-w-5xl` / `max-w-3xl`; 8 page wrappers lost `lg:pl-[18rem]` and their duplicate bottom padding.
- [x] Patient page header: white bar, navy title, 48px back button.
- [x] Mobile docks: 16px corners, `--shadow-float`, Safari lift kept.
- **Gates:** typecheck pass · lint 0 errors / 245 warnings · 105 tests pass · build pass · CDS manifest pass · `data-slot` 633 (+2 new rail slots).
- **Note:** 390px screenshots must use CDP device emulation; plain `--window-size` headless Chrome clamps to ~500px and crops.

## Open items (carried across phases)

- `useSignUpStore.submitSignUp()` resets the store after `signUp(email, password, role)`, so the Step 3 profile fields are never sent anywhere. Fixing this needs a store or backend change and is outside this fork's UI-only scope.
- `theme-hardcoded-color-scan.test.ts`, referenced in `UI_UX_AGENT.md` and `UI_HANDOFF.md`, does not exist in this repository.
