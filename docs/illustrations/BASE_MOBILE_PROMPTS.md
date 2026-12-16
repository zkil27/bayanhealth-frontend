# Base illustration and service-icon set: brief for Antigravity (Figma)

**Status (2026-12-14, revision 2):** redraw requested. The first Base set (revision 1) is live in the app. This revision keeps every rule from revision 1 and adds **a hint of Filipino identity** to each asset: one small, recognisable Filipino motif per image, drawn in the same flat Base geometry.

**What to do:** regenerate the same 22 assets and **overwrite the same files** in `public/illustrations/` (same names, same artboard sizes). No code changes are needed; the registry already points at these files.

**Who does what**
- **Antigravity, with Figma connected:** redraws the 22 assets below, exports them as SVG and saves them over the existing files. **Do not edit any code.** Tell the user when all files are saved.
- **Kiro (the UI agent in this repo), afterwards:** re-runs the asset checks and tests, takes light and dark screenshots and logs the change.

**Figma:** file `9EbqE1fI8vfElcVu0QUQtG`. Duplicate the page "Base mobile set (2026-12)" as **"Base mobile set (2026-12) · Filipino"** and redraw there, so revision 1 stays for comparison. One frame per asset, named with its registry name (for example `services/sick-leave`).

**Out of scope:** the 12 folk-geometric SVGs already in `public/illustrations/` (`patient/home-welcome`, `patient/consult-complete`, `patient/booking-confirmed`, `patient/doctor-matched`, `patient/no-records`, `patient/no-medicines`, `patient/no-doctors`, `shared/no-conversations`, `patient/care-guide`, `patient/file-handoff`, `patient/medical-history`, `patient/onboarding-welcome`). Do not redraw or overwrite them. They are the reference for how Filipino the set should feel: the new assets should sit comfortably next to them, but stay quieter.

---

## How to use

1. For each asset, paste **one master block** (A for spot illustrations, B for service-tile icons), then the **Filipino touch block**, then that asset's prompt.
2. Build the result as a Figma frame at the artboard size listed.
3. Check it against the **acceptance checklist** at the bottom, on all four test backgrounds.
4. Export as SVG (outline strokes, flatten, no embedded images, no text) and save over the path listed.

---

## Rule 1: it must work in light AND dark mode (unchanged)

Every asset is one transparent SVG shown on four backgrounds:

| Background | Hex |
|---|---|
| Cream page (light) | `#f9f4dd` |
| White card (light) | `#ffffff` |
| Dark page | `#0b1117` |
| Dark card | `#161d26` |

So:
- **The outer silhouette of every shape must be a mid-tone** that reads on both light and dark: teal `#18a58c` / `#62c7b4`, lagoon blue `#1a76a3` / `#72bce0`, gold `#e6b332` / `#f0cd73`, coral `#d96236` / `#f3ae8d`.
- **Navy `#074972` and cream `#f3eac5` are for interior details only**, always sitting *on top of* a mid-tone shape.
- **No ground ellipse, no backdrop circle, no background plate.** Transparent canvas.
- **No large white or off-white areas.**

## Rule 2: a hint of Filipino identity (new)

- **One motif per asset, small and supporting.** The subject stays the medical or app object (a certificate, a calendar, a laptop). The motif is a detail on it or beside it, taking up roughly 10–20% of the image. A doctor or patient should still understand the image instantly.
- **Draw motifs as flat geometry, in the palette.** A woven pattern is a band of diamonds, not a photo texture. A flower is five rounded petals, not a botanical drawing.
- **Motif library** (use these; each asset prompt names which one):
  - **Banig weave:** a band or patch of small diamond checks, as on a woven mat.
  - **Capiz window:** a grid of small square panes (pale lagoon) in a frame.
  - **Sampaguita:** a small five-petal flower (cream petals on a teal or gold centre), alone or as a short sprig with two leaves.
  - **Philippine sun:** a circle with eight short rays (gold). The sun alone, never the full flag.
  - **Parol:** a five-point star lantern with two short tails.
  - **Bilao / rattan:** a round woven tray or a rattan basket, drawn with simple woven bands.
  - **Tropical leaf:** a single banana or monstera leaf in teal.
  - **Tasa ng kape:** a small coffee cup with a steam curl.
- **Avoid:** flags, maps, jeepneys, carabaos, nipa huts as the main subject, costumes as caricature, baybayin or any lettering, religious symbols, and anything that reads as a souvenir or a tourism poster. Keep it clinical, calm and modern.
- **People:** simplified Filipino figures with warm-brown skin tones (`#c68a5e`, `#a8703f`) and dark hair, everyday modern clothes or a white-coat equivalent in teal. No facial detail needed.

---

## Master block A: spot illustrations (paste before each spot prompt)

> Flat geometric vector spot illustration in the spirit of Uber's Base illustration system: bold, simple forms built from circles, rounded rectangles and 45° angles; solid fills with one or two tonal shades for depth; no outlines, no strokes, no gradients, no glow, no sparkles, no text or letters, no emoji-style faces. Slight three-quarter perspective on objects, generous negative space. Transparent background with NO ground ellipse, NO backdrop circle and NO background shape. Palette strictly: Teal #18a58c, Light Teal #62c7b4, Deep Teal #13846f, Lagoon #1a76a3, Light Lagoon #72bce0, Pale Lagoon #c5e6f5, Navy #074972 (interior details only), Cream #f3eac5 (interior details only), Sun Gold #e6b332 as a small accent. Every outer silhouette must be a mid-tone colour (teal, lagoon or gold) so it reads on both a cream #f9f4dd background and a near-black #0b1117 background; navy and cream may only appear inside a mid-tone shape. No large white or off-white areas. People are simplified Filipino figures with varied warm-brown skin tones (#c68a5e, #a8703f), dark hair, and minimal facial detail. Calm, reassuring, clinical but human. Export SVG, outlined and flattened, no embedded raster, no text, under 25 KB.

## Master block B: service-tile icons (paste before each tile prompt)

> Flat geometric vector icon in the spirit of Uber's Base service icons, 160×160 artboard, shown on a phone at about 48px, so it must read at a glance at small size: ONE chunky subject filling about 80% of the artboard, slight three-quarter perspective, built from rounded rectangles and circles. Use only 2–3 tones from the colour family given below, plus at most one small navy #074972 or cream #f3eac5 interior detail. The outer silhouette must be the family's mid-tone so it reads on both white #ffffff and near-black #161d26. No background plate, no circle behind it, no ground shadow, no outlines, no gradients, no glow, no text, no fine detail thinner than 6px at 160px. Transparent background. Export SVG, outlined and flattened, no embedded raster, under 12 KB.

## Filipino touch block (paste after the master block, before the asset prompt)

> Add exactly one small Filipino motif, drawn in the same flat geometric style and palette, as a supporting detail that takes about 10–20% of the image: the motif named in the prompt below. It must feel modern and quiet, like a design detail, never a souvenir or tourism image. No flags, no maps, no lettering, no caricature. On tile icons the motif must stay chunky enough to read at 48px; if it would turn into noise, simplify it to two or three bold shapes.

**Colour families for the tiles**

| Family | Main (silhouette) | Light | Deep |
|---|---|---|---|
| Navy (Fit to Work) | Lagoon `#2186b5` | Light lagoon `#72bce0` | Navy `#074972` (interior only) |
| Coral (Sick Leave, Records) | Coral `#d96236` | Light coral `#f3ae8d` | Deep coral `#a8421b` |
| Sun (Prescription) | Gold `#e6b332` | Light gold `#f0cd73` | Deep gold `#c8971c` |
| Lagoon (Lab Review) | Lagoon `#1a76a3` | Light lagoon `#72bce0` | Pale lagoon `#c5e6f5` |
| Teal (All services) | Teal `#18a58c` | Light teal `#62c7b4` | Deep teal `#13846f` |

---

## Assets (22)

### 1. Service-tile icons: master block B + Filipino touch block (160 × 160)

| Save over | Registry name | Family | Motif | Prompt |
|---|---|---|---|---|
| `public/illustrations/services/fit-to-work.svg` | `services/fit-to-work` | Navy | Banig weave | A chunky briefcase in three-quarter view with a rounded handle. A bold band of three light-lagoon banig diamonds runs across the middle of its front, and a round light-lagoon seal with a bold navy check mark sits on the band. |
| `public/illustrations/services/sick-leave.svg` | `services/sick-leave` | Coral | Sampaguita | A medical certificate sheet in light coral with three short deep-coral text bars, tilted 8°. Its seal at the lower-right corner is a chunky five-petal sampaguita flower in coral with a light-coral centre, with two short ribbon tails. |
| `public/illustrations/services/prescription.svg` | `services/prescription` | Sun | Banig weave | A light-gold prescription pad whose header band is a row of bold deep-gold banig diamonds, and a chunky capsule (half gold, half deep gold) resting diagonally across the pad's lower corner. |
| `public/illustrations/services/lab-review.svg` | `services/lab-review` | Lagoon | Rattan | An upright test tube in lagoon, two-thirds filled with light-lagoon liquid, held in a small rattan stand drawn as two bold woven bands, standing in front of a pale-lagoon result sheet with three rising lagoon bars. |
| `public/illustrations/services/records.svg` | `services/records` | Coral | Banig weave | A coral folder, slightly open, with a light-coral sheet peeking out and a bold deep-coral heartbeat line across it. The folder's front flap carries a band of three light-coral banig diamonds. |
| `public/illustrations/services/all-services.svg` | `services/all-services` | Teal | Capiz window | A capiz window: four chunky rounded-square panes (teal, light teal, deep teal, teal) in a 2 × 2 grid inside a thin teal frame. The top-right pane is lifted slightly toward the viewer, as if opening. |

### 2. Patient spot illustrations: master block A + Filipino touch block

| Save over | Registry name | Artboard | Motif | Prompt |
|---|---|---|---|---|
| `public/illustrations/patient/consult-now.svg` | `patient/consult-now` | 288 × 308 | Capiz window | A Filipina woman seen from the waist up, in a teal top, holding a phone at chest height. A lagoon video frame floats beside the phone, showing a Filipino doctor's head and shoulders in a teal coat. Behind her shoulder, a small capiz window of six pale-lagoon panes in a lagoon frame. Three short gold speed lines behind the video frame suggest "right now". |
| `public/illustrations/patient/book-later.svg` | `patient/book-later` | 288 × 262 | Sampaguita | A lagoon calendar page with a teal header band and a grid of pale-lagoon date squares, one date square highlighted in gold. A small sampaguita sprig (two cream flowers, two teal leaves) rests on the top edge of the page where a bell would be. |
| `public/illustrations/patient/finding-doctor.svg` | `patient/finding-doctor` | 448 × 359 | Tropical leaf | Three simplified Filipino doctor busts in teal coats arranged in a gentle arc, the middle one slightly forward and larger. A thick lagoon magnifier ring frames the middle doctor. Two teal banana leaves curve in from the lower left and lower right, framing the group. |
| `public/illustrations/patient/no-bookings.svg` | `patient/no-bookings` | 288 × 187 | Banig weave | An empty pale-lagoon calendar page with a lagoon frame and a teal header band, no dates marked, lying on a small banig mat drawn as a gold-and-teal diamond-weave rectangle seen in perspective. A small round teal plus button rests at the page's lower-right corner. |
| `public/illustrations/patient/care-plan-pending.svg` | `patient/care-plan-pending` | 192 × 205 | Sampaguita | A lagoon clipboard with a navy clip and a pale-lagoon sheet showing three empty teal checkbox rows. A small round gold clock sits at the top-right corner, and one sampaguita flower with a teal leaf is tucked under the clip. |
| `public/illustrations/patient/no-articles.svg` | `patient/no-articles` | 192 × 172 | Banig weave | An open booklet lying flat with pale-lagoon pages and a lagoon cover edge, resting on a small banig mat (gold-and-teal diamond weave). A teal bookmark ribbon hangs from the spine. |

### 3. Doctor spot illustrations: master block A + Filipino touch block

| Save over | Registry name | Artboard | Motif | Prompt |
|---|---|---|---|---|
| `public/illustrations/doctor/standby-on-duty.svg` | `doctor/standby-on-duty` | 192 × 178 | Capiz window | An open laptop in three-quarter view with a lagoon body and a pale-lagoon screen. A teal stethoscope curls in front of the keyboard. Three teal signal arcs rise from the top-right of the screen. A small capiz-shell lamp (a stack of three pale-lagoon rounded squares on a lagoon stem) stands beside the laptop. |
| `public/illustrations/doctor/standby-offline.svg` | `doctor/standby-offline` | 192 × 134 | Tasa ng kape | The same laptop, closed and lying flat, lagoon lid, with a small round gold pause badge (two navy bars) on the lid. Beside it, a small teal coffee cup with a light-lagoon steam curl, meaning "on a break". No signal arcs. |
| `public/illustrations/doctor/all-clear.svg` | `doctor/all-clear` | 192 × 133 | Sampaguita | A lagoon clipboard lying at a slight angle with a pale-lagoon sheet. A large round teal badge holding a bold cream check mark overlaps the sheet, with a small sampaguita sprig (two cream flowers, one teal leaf) beside the badge. |
| `public/illustrations/doctor/day-open.svg` | `doctor/day-open` | 192 × 137 | Philippine sun | A single day page standing upright, lagoon frame and teal header band, with three pale-lagoon open time-slot bars stacked below. A small gold eight-ray sun peeks over the top-right corner. |
| `public/illustrations/doctor/moonlight.svg` | `doctor/moonlight` | 288 × 267 | Parol | A doctor's desk at night: a lagoon desk surface with a phone standing on it, its pale-lagoon screen showing a teal video frame. A large gold crescent moon hangs above, and a small light-lagoon parol (five-point star lantern with two short tails) hangs on a thin line beside it. |
| `public/illustrations/doctor/kyc-upload.svg` | `doctor/kyc-upload` | 192 × 196 | Philippine sun | A professional ID card in three-quarter view: lagoon card with a pale-lagoon photo area, two teal text bars, and a small round gold emblem with an eight-ray sun in its corner. A chunky teal upload arrow rises from the top edge of the card. |
| `public/illustrations/doctor/kyc-under-review.svg` | `doctor/kyc-under-review` | 288 × 209 | Philippine sun | The same ID card with its small gold eight-ray sun emblem, lying slightly tilted, with a thick teal magnifier ring over the photo area and a small round gold clock beside it, meaning "an admin is reviewing". |
| `public/illustrations/doctor/no-history.svg` | `doctor/no-history` | 288 × 299 | Rattan | An open storage box in three-quarter view, its front drawn as a rattan basket weave (lagoon and light-lagoon woven bands), with a teal lid set at an angle and three pale-lagoon file folders standing inside with teal tabs. |
| `public/illustrations/doctor/no-documents.svg` | `doctor/no-documents` | 192 × 133 | Bilao | An empty bilao (round woven tray) seen in three-quarter view: a lagoon rim with light-lagoon woven bands across the base, nothing inside. One pale-lagoon sheet floats just above it, slightly tilted. |

### 4. Shared: master block A + Filipino touch block

| Save over | Registry name | Artboard | Motif | Prompt |
|---|---|---|---|---|
| `public/illustrations/shared/video-waiting.svg` | `shared/video-waiting` | 288 × 161 | Banig weave | A rounded lagoon video frame with a light-lagoon person silhouette (head and shoulders) inside, and a thin band of light-lagoon banig diamonds along the frame's bottom edge. Below it, three round dots in a row: the first teal, the other two pale lagoon, meaning "waiting for the other person". This one is shown on a dark video area, so keep the silhouette light. |

---

## Acceptance checklist (every file)

- [ ] Saved over the existing file: same name, same folder, `.svg`.
- [ ] `viewBox` equals the artboard size (for example `viewBox="0 0 160 160"`).
- [ ] Transparent background: no background rectangle, ellipse or plate.
- [ ] No `<image>` or embedded raster; no `<text>` or fonts; strokes outlined; no gradients.
- [ ] Spot illustrations under 25 KB; tile icons under 12 KB.
- [ ] Every outer silhouette is a mid-tone; navy and cream only inside other shapes.
- [ ] No large white or off-white areas.
- [ ] Exactly one Filipino motif, the one named, at about 10–20% of the image; no flags, maps, lettering or caricature.
- [ ] Viewed on all four backgrounds (`#f9f4dd`, `#ffffff`, `#0b1117`, `#161d26`) and readable on each.
- [ ] Tile icons still read as their service, and the motif doesn't turn to noise, at 48px.
- [ ] Sits comfortably next to the 12 folk-geometric images.

## Handoff

When all 22 files are saved, tell the user. Kiro then re-runs `registry.test.ts` (file exists, size, dark-safe format, no raster, text or gradient), takes light and dark screenshots on the preview page (`/redesign/mobile-base`) and the screens that use them, and logs the change in `CHANGELOG_UI_V5.md`.
