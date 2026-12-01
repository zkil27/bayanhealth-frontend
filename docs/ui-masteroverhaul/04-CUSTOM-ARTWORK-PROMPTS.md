# 04 · Custom Artwork Prompts

These prompts produce flat spot illustrations that match the existing set in `public/illustrations/` (see `docs/illustrations/contact_sheet.png`). None are required for the overhaul to ship. Decision 2026-11-28: the waiting room keeps `WaitingJeepney`; prompt 1 is kept for a later swap.

**House style for every prompt:** transparent background, uniform 2.5px monoline outlines in deep navy (#074972), flat fills only from Bayan teal (#18a58c), soft mint (#c8f4ea or #e6faf5), soft navy tint (#e5f0f7), warm cream (#f3eac5) and off-white (#fefdfb). No gradients, no drop shadows, no 3D shading, no text or letters, generous negative space.

**Delivery:** export as `.webp`, then add the file to `docs/illustrations/manifest.json` and register it in `src/components/primitives/Illustration/registry.ts` with its exact pixel size.

## 1. Calm clinical waiting room
- **Size:** 640×360 (16:9).
- **Target:** optional replacement for the shaded `WaitingJeepney` MP4 in the patient waiting room.
- **Suggested id:** `patient/waiting-room`.

> Flat editorial vector spot illustration on a transparent background, clean uniform 2.5px monoline outlines in deep navy (#074972), limited flat color fills using Bayan teal (#18a58c), soft mint (#c8f4ea), warm cream (#f3eac5), and off-white (#fefdfb). A calm, reassuring scene of a middle-aged Filipino patient sitting comfortably by a sunny window with a cup of warm tea and a smartphone resting beside a small potted plant, while a subtle stethoscope emblem in a clean card floats nearby indicating a doctor reviewing their chart. Dignified, minimal geometric details, zero gradients, zero drop shadows, zero text or letters, generous negative space.

## 2. Restricted / no access
- **Size:** 400×300 (4:3).
- **Target:** replaces the 448×811 portrait `shared/no-access.webp`, which is too tall for a landscape empty state.
- **Suggested id:** `shared/no-access` (same id, new file).

> Minimal flat clinical vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline linework, flat fills exclusively in Bayan teal (#18a58c), soft mint (#e6faf5), and warm cream (#f3eac5). A clean medical clipboard with a simple keyhole shield badge in the center and a folded stethoscope beside it, composed horizontally in a balanced 4:3 frame. Calm, trustworthy, non-alarming, zero red warning triangles, zero gradients, zero shadows, zero text.

## 3. Pending lab upload
- **Size:** 288×220.
- **Target:** the lab-upload prompt on Patient Home and the care plan.
- **Suggested id:** `patient/lab-upload`.

> Flat vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline strokes, flat fills in Bayan teal (#18a58c), soft mint (#c8f4ea), and warm cream (#f3eac5). A clean smartphone gently framing a crisp paper laboratory test sheet with an upward teal arrow badge, resting flat and uncluttered. Approachable for elderly and young users alike, minimal shapes, zero gradients, zero shadows, zero text.

## 4. Empty medical chart
- **Size:** 288×220.
- **Target:** the empty state of `MyMedicalHistoryCard` on Patient Health.
- **Suggested id:** `patient/no-chart`.

> Flat vector spot illustration on a transparent background, uniform 2.5px deep navy (#074972) monoline outlines, flat fills in Bayan teal (#18a58c), soft navy tint (#e5f0f7), and warm cream (#f3eac5). An open structured medical folder with neat horizontal ruled lines and a small teal heart-rate bookmark tab on the side. Crisp, calm, clinical warmth, zero gradients, zero 3D shading, zero text.
