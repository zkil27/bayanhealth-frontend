import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

/**
 * Guards for the patient mobile layer (Base-structured, CHANGELOG_UI_V5
 * 2026-12-13). The layer must be purely additive: new `--m-*` names only, so
 * the doctor portal's `rounded-*` / `shadow-*` never move.
 */

const SRC = join(process.cwd(), "src");
const TOKENS = readFileSync(join(SRC, "styles", "bayanhealth-tokens.css"), "utf8");
const GLOBALS = readFileSync(join(SRC, "app", "globals.css"), "utf8");

function stripComments(css: string): string {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

/** Bodies of every rule whose selector list matches `selector`. */
function blocksFor(css: string, selector: RegExp): string[] {
  const clean = stripComments(css);
  const out: string[] = [];
  const pattern = /([^{}]+)\{([^{}]*)\}/g;
  for (let m = pattern.exec(clean); m; m = pattern.exec(clean)) {
    if (selector.test(m[1].trim())) out.push(m[2]);
  }
  return out;
}

const lightBlocks = blocksFor(TOKENS, /^:root$/).join("\n");
const darkBlocks = blocksFor(TOKENS, /\.dark/).join("\n");

const LIGHT_TOKENS = [
  "--m-radius-sm",
  "--m-radius-md",
  "--m-radius-lg",
  "--m-radius-sheet",
  "--m-elev-float",
  "--m-elev-above",
  "--m-elev-sheet",
  "--m-press",
  "--m-scrim",
  "--m-target",
  "--m-target-lg",
  "--m-row",
  "--m-row-2line",
  "--m-topbar",
  "--m-nav",
  "--m-gutter",
  "--m-ease-enter",
  "--m-ease-exit",
  "--m-ease-move",
  "--m-dur-press",
  "--m-dur-quick",
  "--m-dur-sheet",
  "--m-dur-enter",
  "--m-skeleton-bone",
  "--m-skeleton-sheen",
];

/** Colour-bearing tokens need a dark value of their own. */
const DARK_TOKENS = [
  "--m-elev-float",
  "--m-elev-above",
  "--m-elev-sheet",
  "--m-press",
  "--m-scrim",
  "--m-skeleton-bone",
  "--m-skeleton-sheen",
];

describe("patient mobile token layer", () => {
  it.each(LIGHT_TOKENS)("defines %s on :root", (name) => {
    expect(lightBlocks).toMatch(new RegExp(`${name}\\s*:`));
  });

  it.each(DARK_TOKENS)("defines a dark value for %s", (name) => {
    expect(darkBlocks).toMatch(new RegExp(`${name}\\s*:`));
  });
});

describe("doctor density layer", () => {
  it.each(["--d-control", "--d-control-sm", "--d-row", "--d-row-2line", "--d-gutter"])("defines %s on :root", (name) => {
    expect(lightBlocks).toMatch(new RegExp(`${name}\\s*:`));
  });
});

describe("doctor-portal protection", () => {
  // These names are also Tailwind's rounded-*/shadow-* keys and are read by
  // every doctor surface. The mobile layer must never retune them.
  const PROTECTED: Record<string, string> = {
    "--radius-xs": "6px",
    "--radius-sm": "10px",
    "--radius-md": "14px",
    "--radius-lg": "24px",
    "--radius-xl": "32px",
    "--shadow-xs": "0 1px 2px rgba(219, 210, 168, 0.35)",
    "--shadow-sm": "0 2px 4px rgba(219, 210, 168, 0.3), 0 1px 2px rgba(120, 110, 80, 0.06)",
    "--shadow-md": "0 10px 26px rgba(120, 110, 80, 0.14), 0 2px 6px rgba(120, 110, 80, 0.06)",
    "--shadow-lg": "0 18px 42px rgba(120, 110, 80, 0.18), 0 4px 10px rgba(120, 110, 80, 0.07)",
  };

  it.each(Object.entries(PROTECTED))("keeps %s at its shipped light value", (name, value) => {
    const escaped = value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    expect(lightBlocks).toMatch(new RegExp(`${name}\\s*:\\s*${escaped}\\s*;`));
  });

  it("keeps the globals.css radius base at 0.5rem", () => {
    expect(stripComments(GLOBALS)).toMatch(/--radius:\s*0\.5rem;/);
  });
});

describe("type ramp utilities", () => {
  const UTILITIES = [
    "m-display",
    "m-heading-lg",
    "m-heading-md",
    "m-heading-sm",
    "m-label-lg",
    "m-label-md",
    "m-label-sm",
    "m-body-lg",
    "m-body-md",
    "m-body-sm",
    "m-caption",
    "m-press",
    "m-skeleton",
  ];

  it.each(UTILITIES)("declares @utility %s in globals.css", (name) => {
    expect(GLOBALS).toMatch(new RegExp(`@utility\\s+${name}\\s*\\{`));
  });
});

describe("--text-body", () => {
  it("is declared only as a colour (never a font size)", () => {
    const decls = [...stripComments(TOKENS).matchAll(/--text-body\s*:\s*([^;]+);/g)].map((m) => m[1].trim());
    expect(decls.length).toBeGreaterThan(0);
    for (const value of decls) {
      expect(value, `--text-body: ${value}`).not.toMatch(/^\d|rem|px|clamp\(/);
    }
  });
});
