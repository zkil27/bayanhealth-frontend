import { existsSync, statSync } from "node:fs";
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
});
