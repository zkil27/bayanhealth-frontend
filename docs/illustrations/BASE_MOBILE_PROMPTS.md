# Base mobile illustration set: Figma AI prompts

**Status (2026-12-13):** the Figma MCP server was not connected in the session that built the patient mobile layer, so these assets were not generated. The code already handles their absence. Each slot uses the existing asset, or a Lucide icon on a toned plate, until its file is in `public/illustrations/`.

**Target file:** `9EbqE1fI8vfElcVu0QUQtG`, on a new page named **"Base mobile set (2026-12)"**.

## How to use

1. Paste the master style block, then one asset prompt, into Figma AI (Make / First Draft image generation) for each asset.
2. Export the asset as SVG at the artboard size listed. Outline strokes, flatten, and embed no raster. Keep the file under 25 KB.
3. Save it to the path in the table.
4. Register it in `src/components/primitives/Illustration/registry.ts` with `format: "svg"` and `onDark: true`.
5. Run `npm test`. `registry.test.ts` checks that the file exists and is under 25 KB.

Nothing else needs to change. `Tile` and the empty states pick a registered name up automatically.

## Master style block (prepend to every prompt)

> Flat geometric vector spot illustration in the spirit of Uber's Base illustration system: bold, simple forms built from circles, rounded rectangles and 45° angles; solid fills with one or two tonal shades for depth; no outlines, no gradients, no glow, no sparkles, no text, no emoji-style faces. Slight three-quarter perspective on objects, generous negative space, one soft cream ground ellipse. Palette strictly: Navy #074972, Teal #18a58c, Deep Teal #13846f, Cream #f3eac5, Off-white #fefdfb, Ink #323232 for small details, Sun Gold #e6b332 as a single small accent. People are simplified Filipino figures with varied warm-brown skin tones and minimal facial detail. Calm, reassuring, clinical but human. Must read on both cream (#f9f4dd) and near-black (#0b1117) backgrounds: avoid large pure-white areas. Transparent background. Export SVG, outlined and flattened, no embedded raster, under 25 KB.

## Assets

### Service tiles (160 × 160, shown at about 44px)

These sit on a small tile, so each one needs a single, chunky subject with no fine detail.

| File | Registry name | Prompt (after the master block) |
|---|---|---|
| `public/illustrations/services/consult.svg` | `services/consult` | A smartphone tilted 15° showing a doctor in a teal coat on a video call. A small navy camera dot at the top of the phone. One gold call-signal arc beside it. |
| `public/illustrations/services/schedule.svg` | `services/schedule` | A navy calendar page with two ring binders and a teal header band. A round cream clock overlaps its lower-right corner, with navy hands at 10:10. |
| `public/illustrations/services/fit-to-work.svg` | `services/fit-to-work` | A navy briefcase, three-quarter view, with a round teal seal on its front. The seal holds a cream check mark. |
| `public/illustrations/services/sick-leave.svg` | `services/sick-leave` | A cream certificate sheet with three navy text bars, and a gold rosette seal at the bottom right with two short ribbon tails. |
| `public/illustrations/services/prescription.svg` | `services/prescription` | A cream prescription pad with a navy header bar, and a teal-and-cream capsule resting diagonally across the pad's corner. |
| `public/illustrations/services/lab-review.svg` | `services/lab-review` | An upright test tube with teal liquid two-thirds full, standing in front of a cream result sheet that has a navy bar chart of three bars. |
| `public/illustrations/services/records.svg` | `services/records` | A navy folder, slightly open, with a cream sheet peeking out. A teal heartbeat line runs across the sheet. |
| `public/illustrations/services/all-services.svg` | `services/all-services` | Four rounded-square tiles in a 2 × 2 grid with small gaps: teal, navy, cream and deep teal. The top-right tile is lifted slightly toward the viewer. |

### Large home tiles (240 × 240, shown at about 64px)

These replace the two WebP files. The registry entries change from `webp` to `svg`.

| File | Registry name | Prompt |
|---|---|---|
| `public/illustrations/patient/consult-now.svg` | `patient/consult-now` | A Filipino woman in a casual cream top seen from the waist up, holding a phone at chest height. A small teal video frame floats beside the phone, showing a doctor's head and shoulders. Three short gold speed lines behind the frame suggest "right now". |
| `public/illustrations/patient/book-later.svg` | `patient/book-later` | A navy calendar page with one teal date square highlighted, and a small cream bell resting on its top edge. A gold dot on the bell. |

### Empty and waiting states (240 × 240)

| File | Registry name | Prompt |
|---|---|---|
| `public/illustrations/patient/finding-doctor.svg` | `patient/finding-doctor` | Three simplified doctor busts in teal coats arranged in a gentle arc, the middle one slightly forward. A navy magnifier circle frames the middle doctor. |
| `public/illustrations/patient/no-bookings.svg` | `patient/no-bookings` | An empty cream calendar page with a navy header band and no marked dates. A small teal plus button rests at its lower-right corner. |
| `public/illustrations/patient/no-articles.svg` | `patient/no-articles` | An open booklet lying flat with blank cream pages. A teal bookmark ribbon hangs from the spine. |
| `public/illustrations/patient/care-plan-pending.svg` | `patient/care-plan-pending` | A cream clipboard with a navy clip and three empty checkbox rows. A small round gold clock sits at the top-right corner. |
| `public/illustrations/shared/video-waiting.svg` | `shared/video-waiting` | A rounded navy video frame with a cream silhouette placeholder inside, and a teal progress bar of three segments below it, the first segment filled. |

### Auth (240 × 240)

| File | Registry name | Prompt |
|---|---|---|
| `public/illustrations/auth/welcome.svg` | `auth/welcome` | A Filipino patient sitting comfortably on a navy sofa at home, holding a phone. A teal speech bubble above the phone contains a cream stethoscope shape. A small potted plant in deep teal at the sofa's side. |

## After generating

- Swap each `webp` registry entry for its `svg` version and set `onDark: true`. Delete a WebP file only once nothing else references it.
- Add an entry to `CHANGELOG_UI_V5.md` listing the generated files and linking the Figma page.
