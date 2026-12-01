# 01 · HCI Research and Principles

Each principle below names the failure it fixes and the rule that `DESIGN.md` turns it into. Sources are listed at the end of each section.

## 1. Two surfaces and concentric radii (elevation physics)

**Principle.** A working screen reads fastest with two levels: a neutral ground and a raised surface with a crisp edge. Nested corners look intentional only when the inner radius equals the outer radius minus the padding between them.

**Failure found.** Signed-in shells stacked the cream `.bg-satin` page under off-white cards with cream-tinted shadows, so cards had almost no luminance contrast with the page. Cards were nested 3–4 deep, and inner boxes used larger radii (26–32px brand tokens) than the cards around them.

**Rule.** Signed-in portals use `--surface-canvas` (#f5f7f8 / #0b1117) with white `--surface-card` cards, a 1px border and a 1–3px neutral shadow. No card inside a card. `R_inner = max(4px, R_outer − padding)`: controls 8px, widgets 8px, cards 12px, canvases 16px.

**Correction to PLAN.md §3.1.** The plan states that `rounded-lg` renders 24px and `rounded-xl` 32px. The compiled CSS shows otherwise: because `globals.css` declares the radius scale with `@theme inline`, `.rounded-lg` compiles to `border-radius: var(--radius)` (8px) and `.rounded-xl` to `calc(var(--radius) + 4px)` (12px). The hijack is real only for code that references the variables directly, such as `rounded-(--radius-md)` (55 uses, 14px), `rounded-(--radius-card)` (41 uses, 26px), `rounded-(--radius-canvas)` (14 uses, 28px), `rounded-(--radius-widget)` (18px), and for `rounded-xs` (6px instead of 2px). Phase 1 fixes those variables.

Sources: [Apple Human Interface Guidelines, Materials and layout](https://developer.apple.com/design/human-interface-guidelines/layout); [Material Design 3, Elevation](https://m3.material.io/styles/elevation/overview).

## 2. Gestalt proximity and container proportion

**Principle.** People group items that sit close together. Tight internal spacing (6–8px) and generous gaps between sections (24–32px) create groups without drawing a box around every field. Content width should match the task: a form wants a narrow measure, a queue wants width.

**Failure found.** Every symptom and vital had its own box. `PatientShell` pinned narrow pages hard left behind a floating 15rem island, leaving half of a desktop monitor empty, while wide pages stretched past 1600px. Patient pages added a second 6rem bottom padding on top of the shell's, and doubled `px-4` gutters squeezed cards to about 296px on a 360px phone.

**Rule.** Dock rails in the flow. Center content inside `<main>` at `max-w-3xl` (focused) or `max-w-5xl` (operational). The shell owns bottom clearance once. Containers hug their content.

Sources: [NN/G, Proximity Principle in Visual Design](https://www.nngroup.com/articles/gestalt-proximity/); [NN/G, Line Length and Readability](https://www.nngroup.com/articles/text-line-length/).

## 3. Clinical cognitive load (visual crowding, Hick's law)

**Principle.** Clinicians scan, they do not read. Peripheral clutter slows the eye finding what matters, and every extra visible choice adds decision time. The EHR literature recommends showing the current task at full detail and everything else as compact context.

**Failure found.** The desktop post-consult workspace opened S, O, A, P, Labs, all 7 history sections and patient details at once (about 14 open blocks). Allergies appeared 4 times and vitals twice. Three solid teal CTAs competed, and 20+ colored status pills plus 14 "Mark reviewed" / "Edit" buttons were visible together.

**Rule.** Focus and context: only the active step (Review → Assess → Deliver) is fully expanded; other steps compress to one-line summaries. The patient rail becomes `Intake | Chart | Labs` tabs. One solid primary CTA per region. Allergies are shown once, at the top of the patient context.

Sources: [Belden, Grayson and Barnes, *Inspired EHRs: Designing for Clinicians*](http://inspiredehrs.org/); [Hick–Hyman law overview, Interaction Design Foundation](https://www.interaction-design.org/literature/topics/hick-s-law).

## 4. Wide-age accessibility (18–85+), Fitts's law and explicit affordances

**Principle.** Aging eyes lose near focus and contrast sensitivity. Mild tremor makes small targets and scroll-wheel pickers error-prone. Icon-only controls cause hesitation in older and less tech-comfortable users. Labels and generous targets help everyone.

**Failure found.** `Input` and `Button` defaulted to 32px. The consultation room used 9px labels. `SignUpFlow` clipped content with `overflow-hidden` when the keyboard opened or text zoom was 125%+. The queue hid "View intake" behind a 28px eye icon. Sign-up asked for a date of birth with a 36px scroll wheel spanning 1910–2026.

**Rule.**
- Patient: ≥16px body and input text, 48–56px targets with ≥8px gaps, a 3-box Day / Month / Year date of birth, text labels on actions.
- Doctor: ≥12px labels, 14–15px `tabular-nums` values, 36–40px labelled controls (48px on phones), hotkeys for repeat actions.
- Everyone: ≥4.5:1 text contrast, visible focus rings, `prefers-reduced-motion` respected, color never the only signal.

Sources: [WCAG 2.2, SC 2.5.8 Target Size (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html); [WCAG 2.2, SC 1.4.3 Contrast (Minimum)](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html); [GOV.UK Design System, Date input](https://design-system.service.gov.uk/components/date-input/); [NHS digital service manual, Accessibility](https://service-manual.nhs.uk/accessibility); [NN/G, Usability for Seniors](https://www.nngroup.com/articles/usability-for-senior-citizens/).

## 5. Calm motion

**Principle.** Motion should confirm a state change, not decorate. Bouncy easing and pulsing indicators create restlessness for anxious patients and fatigue for clinicians.

**Rule.** Use the existing calm motion tokens (`--ease-out`, 120–320ms). No elastic or bounce curves (the `NumberTicker` overshoot curve is removed), no hover lift, no ping or pulse except for a live recording or call indicator. The 2-second `HoldToReleaseButton` transition must never be shortened by a global rule.

Sources: [WCAG 2.2, SC 2.3.3 Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html).
