---
name: BayanHealth
description: Philippine clinical care-loop platform. Quiet Clinical Authority for patients (18–85+) and licensed physicians.
colors:
  brand-navy: "#074972"
  bayan-teal: "#18a58c"
  action-teal: "#13846f"
  action-teal-hover: "#0f7a66"
  action-teal-active: "#0a4a3e"
  mint-tint: "#e6faf5"
  navy-tint: "#e5f0f7"
  cream-page: "#f9f4dd"
  cream-band: "#f3eac5"
  canvas: "#f5f7f8"
  surface: "#ffffff"
  ink-body: "#323232"
  ink-muted: "#5a646b"
  ink-subtle: "#626e76"
  border-subtle: "#dfe8ee"
  border-default: "#d1dde6"
  border-strong: "#b9c6ce"
  attention-amber: "#8a4b0f"
  danger-red: "#9e3838"
  danger-fill: "#b64545"
  gold-soon: "#c8971c"
  ai-violet: "#5b3fa8"
  canvas-dark: "#0b1117"
  surface-dark: "#151d26"
typography:
  display:
    fontFamily: "MomoTrust Display, Inter, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 1.5rem + 3.3vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 1.2rem + 0.8vw, 1.625rem)"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.3
  body-patient:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.6
  body-doctor:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.3
  data:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.3
    fontFeature: "\"tnum\" 1"
rounded:
  xs: "4px"
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  widget: "8px"
  control: "8px"
  control-lg: "10px"
  card: "12px"
  canvas: "16px"
  pill: "999px"
spacing:
  tight: "6px"
  group: "8px"
  block: "16px"
  section: "24px"
  region: "32px"
components:
  button-primary:
    backgroundColor: "{colors.action-teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    height: "36px"
    padding: "0 12px"
  button-primary-hover:
    backgroundColor: "{colors.action-teal-hover}"
  button-primary-patient:
    backgroundColor: "{colors.action-teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control-lg}"
    height: "48px"
    padding: "0 20px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.brand-navy}"
    rounded: "{rounded.control}"
    height: "36px"
  button-landing-cta:
    backgroundColor: "{colors.action-teal}"
    textColor: "{colors.surface}"
    rounded: "{rounded.pill}"
    height: "48px"
    padding: "0 24px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.control}"
    height: "40px"
  input-patient:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.control-lg}"
    height: "48px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.card}"
    padding: "16px"
  chip-status:
    backgroundColor: "{colors.mint-tint}"
    textColor: "{colors.action-teal-hover}"
    rounded: "{rounded.pill}"
    height: "24px"
    padding: "0 8px"
---

# Design System: BayanHealth

## Overview

**Creative North Star: "Quiet Clinical Authority"**

BayanHealth looks like a well-run Philippine clinic: a clean, cool working surface, white charts with crisp edges, a navy voice for structure and a single teal for "go". Warmth comes from the public face (cream page, editorial photography, the herringbone weave) and from plain, kind copy, not from tinting every working surface yellow. Signed-in portals are tools first. A patient who is sick and anxious, or a 70-year-old attending on a hospital workstation, should see one obvious next step and nothing that competes with it.

Density is set per audience, not per page. Patients get large type, 48px targets and one task per screen. Doctors get a dense, scannable cockpit (13–15px tabular values, 36–40px labelled controls, hotkeys), with the active clinical step expanded and everything else folded into one-line summaries. Both portals share one token set, one button, one card and one sheet. Only density changes.

This system replaces five earlier visual dialects (shadcn base, `redesign/primitives`, `BrandUI`, editorial landing, raw Tailwind palette leaks). The old look is evidence, not a reference: 26–32px "pillow" radii, cream-on-cream nesting, hover-lifting buttons and bento grids of identical tiles are retired.

**Key Characteristics:**
- Two surfaces only on signed-in screens: cool canvas (Level 0) and white surface with a 1px border (Level 1).
- One primary solid CTA per region. Everything else is outline, ghost or link.
- Status is always icon plus words (`StatusText`), never color alone.
- Corners are 8–12px. Pills are only for chips, badges, avatars, switches and Landing CTAs.
- Motion is calm, short and optional: no bounce, no lift on hover, no pulsing dots.

## Colors

A restrained clinical palette: navy carries structure, teal carries action and health, and every other hue has exactly one job.

### Primary
- **Action Teal** (`--action-primary`, #13846f): the fill behind every primary CTA and the color of teal text on white. White on it is 4.61:1. Hover goes darker (#0f7a66), press darker again (#0a4a3e). Never lighter.
- **Bayan Teal** (`--teal-700`, #18a58c): brand accent for icons, borders, focus rings and illustration. It fails AA as a text or white-label fill (3.09:1), so it is never used under white text.

### Secondary
- **Brand Navy** (`--navy-700`, #074972): headings, links, structure, the clinical voice. Soft navy tint (`--surface-brand-soft`, #e5f0f7) marks informational context.

### Tertiary (single-meaning hues)
- **Attention Amber** (`--attention-*`, #8a4b0f on #fcf0e0): "a person must look at this", such as a draft awaiting review or an elevated vital. Not an emergency.
- **Danger Red** (`--danger-*`, #9e3838 text, #b64545 fill): emergencies, red flags, blocking errors and destructive actions only.
- **Gold** (`--status-soon-*`, #c8971c): "Soon" badges and highlights. Never a CTA.
- **AI Violet** (`--ai-*`, #5b3fa8): doctor-portal provenance for machine-authored text. Patients never see it.
- **Care Violet** (`--widget-care-*`): the patient's care-plan family. Same hue ramp as AI Violet, separate tokens and separate meaning.

### Neutral
- **Canvas** (`--surface-canvas`, #f5f7f8 light / #0b1117 dark): ground for signed-in Patient, Doctor and Admin portals.
- **Surface** (`--surface-card`, #ffffff light / #151d26 dark): cards, sheets, rails, tables.
- **Cream Page** (`--surface-page`, #f9f4dd) and **Cream Band** (`--surface-warm`, #f3eac5): public marketing, auth and landing only (`.bg-satin`).
- **Ink** (`--text-body` #323232, `--text-muted` #5a646b, `--text-subtle` #626e76): body, secondary and tertiary text, all ≥4.5:1 on white and canvas.
- **Borders** (`--border-subtle` #dfe8ee, `--border-default` #d1dde6, `--border-strong` #b9c6ce): dividers, card edges and input strokes, in that order of weight.

### Named Rules
**The One Teal Fill Rule.** A region (card, sheet, toolbar, rail) has at most one solid Action Teal button. If two actions both look primary, one of them is wrong.

**The Cream Is Public Rule.** Cream surfaces and the herringbone weave appear only on public routes (landing, auth, verify). Signed-in portals sit on the cool canvas.

**The Token-Only Rule.** No Tailwind palette classes (`amber-*`, `slate-*`, `rose-*`, `emerald-*`, `indigo-*`) and no hex values in components. Hex lives in `bayanhealth-tokens.css`. The only exception is `.bh-paper`, which pins printed documents to light values.

## Typography

**Display Font:** MomoTrust Display (falls back to Inter until the asset ships)
**Body Font:** Inter (with system-ui)

**Character:** One humanist sans does almost everything. Hierarchy comes from size and weight steps, not from fading text or adding color.

### Hierarchy
- **Display** (700, `--text-display-2`, 1.05): Landing hero and marketing headlines only.
- **Headline** (700, `--text-h3`, 1.15): page titles in portals.
- **Title** (600, 16px, 1.3): card and section titles.
- **Body, patient** (400, 16px, 1.6): every patient-facing paragraph and every input. 16px is a floor, so iOS never zooms.
- **Body, doctor** (400, 14px, 1.45): clinical text in the doctor cockpit. Long-form notes stay at 15px.
- **Label** (600, 12px, 1.3): field labels and table headers. 12px is the floor everywhere; 9–11px labels are retired.
- **Data** (600, 14–15px, tabular-nums): vitals, times, counts, money. Numbers line up in columns and never animate.

### Named Rules
**The 12px Floor Rule.** No text below 12px in any portal. Patient body and input text never go below 16px.

**The Static Numbers Rule.** Counts and vitals use `tabular-nums` and update in place. No rolling or bouncing digits.

## Layout

- **Shells.** Patient and Doctor portals dock a full-height navigation rail on the left (in flow, not floating). Content sits inside `<main>` and is centered: `max-w-3xl` for focused tasks (intake, booking, profile) and `max-w-5xl` for operational views (queue, history, health). Full-viewport clinical chrome (post-consult, call room) is the only exception.
- **Mobile.** Patient portal uses one bottom dock. The shell owns the bottom clearance once, including `--safe-bottom-max`. Pages never add their own bottom padding for the dock.
- **Grid.** 4px base. Related items sit 6–8px apart, blocks 16px, sections 24–32px. Inner grouping uses spacing and `divide-y` rules, not more boxes.
- **Doctor cockpit.** Multi-column at ≥1024px: queue or context on the left, active work in the center, patient rail on the right (resizable). Only the active step (Review, Assess, Deliver) is fully open.
- **Height.** Containers hug their content. No `h-full flex-1` boxes stretched to fill an empty viewport.

### Named Rules
**The No Nested Cards Rule.** A card never contains another card. Use a heading, spacing and a 1px divider instead.

## Elevation & Depth

Depth is tonal first, with a whisper of shadow. Level 0 is the canvas. Level 1 is a white surface with a 1px `--border-subtle` or `--border-default` edge and `--shadow-card` (a 1–3px neutral shadow). Overlays (sheets, dialogs, popovers, toasts) are Level 2 with `--shadow-lg`. There is no Level 3. Shadows are neutral slate, never cream-tinted. Nothing lifts on hover; interactive cards change border color instead.

### Shadow Vocabulary
- **Card** (`--shadow-card`: `0 1px 2px rgb(15 23 42 / 0.04), 0 1px 3px rgb(15 23 42 / 0.06)`): Level 1 surfaces, always paired with a 1px border.
- **Float** (`--shadow-float`: `0 4px 16px rgb(15 23 42 / 0.08), 0 1px 3px rgb(15 23 42 / 0.05)`): sticky bars and the docked mobile nav.
- **Overlay** (`--shadow-lg`): sheets, dialogs and popovers only.

### Named Rules
**The Two Surfaces Rule.** Any signed-in screen uses exactly two background levels behind content: canvas and surface. A third tint is allowed only for a semantic state (danger, attention, AI, selected).

## Shapes

Gently squared, clinical corners. Radii obey concentric nesting: `R_inner = max(4px, R_outer − padding)`.

- **Controls** (buttons, inputs, selects): 8px (`--radius-control`); 44px+ patient controls 10px (`--radius-control-lg`).
- **Widgets inside a card** (tiles, list rows, thumbnails): 8px (`--radius-widget`).
- **Cards, sheets, dialogs**: 12px (`--radius-card`).
- **Page-level canvases, hero slabs, mobile bottom sheets (top corners)**: 16px (`--radius-canvas`).
- **Pills** (`--radius-pill`): chips, badges, avatars, switches, segmented-tab thumbs and Landing CTAs. Never app buttons.

The Tailwind names follow the same scale: `rounded-sm` 4px, `rounded-md` 6px, `rounded-lg` 8px, `rounded-xl` 12px, `rounded-2xl` 16px. `rounded-3xl` and arbitrary radii above 16px are retired.

## Components

### Buttons
- **Shape:** 8px corners (10px on 44px+ patient buttons). Pill only on Landing marketing CTAs.
- **Primary:** Action Teal fill, white label, 600 weight. Flat at rest; hover darkens; press darkens further and sinks 1px. No lift, no inset edge, no glow.
- **Outline:** white surface, `--border-default` stroke, navy label. For the second action in a region.
- **Ghost / Link:** for tertiary actions and inline navigation.
- **Destructive:** soft danger tint with a red label for in-context deletes; solid `--danger-fill` only for irreversible exits (Leave call).
- **Sizes:** `xs` 28px, `sm` 32px, `default` 36px, `lg` 44px, `xl` / `touch` 48px. Icon buttons match. Patient screens use `xl` or `touch`.
- **Disabled:** flat `--disabled-bg` fill with a readable `--disabled-fg` label (≥5:1). Never 50% opacity.

### Chips
- **Style:** pill, 12px/600 label, tinted semantic background with matching foreground, icon first (`StatusText`).
- **State:** a selectable chip shows a check icon and a 1px Action Teal border when selected, not just a fill change.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** `--surface-card` on `--surface-canvas`.
- **Shadow Strategy:** `--shadow-card` plus a 1px border (see Elevation).
- **Internal Padding:** 16px (doctor), 16–20px (patient).

### Inputs / Fields
- **Style:** white fill, 1px `--input` stroke, 8px corners, 40px tall by default. Patient forms use 48px with 16px text.
- **Focus:** border shifts to the ring color with a 3px soft ring.
- **Error / Disabled:** danger border plus message below with an icon. Disabled uses the disabled tokens, not opacity.

### Navigation
- **Rail:** docked in the flow, full height, 240px, white `--surface-card` with a 1px right border. Nav sits directly under the logo; account controls (theme, sign out) pin to the bottom. Items are 40px with icon and label. The current page uses the mint tint, teal text and 600 weight, never a solid teal fill. No floating island.
- **Mobile dock:** opaque white dock lifted 12px above the safe area (Safari toolbar rule), 64px tall, 16px corners, `--shadow-float`. Labelled icons; the active tab gets the mint tint and teal text.
- **Page header (patient):** white bar with a 1px bottom rule, navy title, optional 48px back button. The content column below shares its left edge.

### Sheets & Dialogs
- One system: `ResponsiveSheet` (bottom sheet on phones, dialog or side sheet on desktop) and `Dialog`. Close buttons have a 44px hit area.

## Do's and Don'ts

### Do:
- **Do** put signed-in screens on `--surface-canvas` with white `--surface-card` cards and a 1px border.
- **Do** keep one solid Action Teal button per region.
- **Do** write status as icon plus words with `StatusText`.
- **Do** give patient controls 48px height with at least 8px between targets, and doctor controls 36–40px with visible labels.
- **Do** collapse non-active clinical steps into one-line summaries.
- **Do** use Lucide icons at a consistent 1.5–2px stroke.

### Don't:
- **Don't** use `rounded-3xl`, `--radius-card` above 12px, or pill-shaped app buttons.
- **Don't** nest a card inside a card, or stack cream on cream.
- **Don't** use Tailwind palette classes or hex values in components.
- **Don't** lift buttons or cards on hover (`hover:-translate-y-*`).
- **Don't** use gradients, glass, neon glows, pulsing dots, sparkle badges or platform emojis.
- **Don't** hide a primary action behind an unlabelled icon.
- **Don't** put white text on `#18a58c`.
