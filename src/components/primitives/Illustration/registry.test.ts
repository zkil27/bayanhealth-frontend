import { existsSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { ILLUSTRATIONS } from "./registry";

/**
 * Every registered illustration must exist on disk, and vector spots must stay
 * small enough to ship inline on a mid-range phone on patchy data. A name is
 * only registered once its file lands (see docs/illustrations/BASE_MOBILE_PROMPTS.md);
 * until then `Tile` and the empty states fall back to a Lucide icon.
 */
const PUBLIC = join(process.cwd(), "public", "illustrations");
const MAX_SVG_BYTES = 25 * 1024;

const entries = Object.entries(ILLUSTRATIONS).map(([name, meta]) => {
  const ext = (meta as { format?: string }).format ?? "webp";
  return { name, ext, file: join(PUBLIC, `${name}.${ext}`) };
});

describe("illustration registry", () => {
  it.each(entries)("$name resolves to a file", ({ file }) => {
    expect(existsSync(file)).toBe(true);
  });

  const svgs = entries.filter((e) => e.ext === "svg");

  it.each(svgs)("$name is under 25 KB", ({ file }) => {
    expect(statSync(file).size).toBeLessThanOrEqual(MAX_SVG_BYTES);
  });

  // Dark-mode safety (Base set, 2026-12): every illustration is a transparent
  // SVG that reads on both themes, so `Illustration` never needs the cream
  // plate it used to put behind light-only WebP art.
  it.each(entries)("$name is a dark-safe SVG", ({ name }) => {
    const meta = ILLUSTRATIONS[name as keyof typeof ILLUSTRATIONS];
    expect(meta.format).toBe("svg");
    expect(meta.onDark).toBe(true);
  });

  it.each(svgs)("$name has no raster, text or gradient", ({ file }) => {
    const svg = readFileSync(file, "utf8");
    expect(svg).not.toMatch(/<image\b|<text\b|Gradient|base64/);
  });
});
