import { describe, expect, it } from "vitest";

import { topBarState } from "./mobile-top-bar-state";

import { listItemElement, listItemHeightClass, listItemMinHeight } from "./list-item-helpers";

describe("topBarState", () => {
  it("keeps the bar quiet while the large title is visible", () => {
    expect(topBarState({ hasLargeTitle: true, sentinelVisible: true })).toEqual({
      showBarTitle: false,
      showDivider: false,
    });
  });

  it("hands the title to the bar once the large title is under it", () => {
    expect(topBarState({ hasLargeTitle: true, sentinelVisible: false })).toEqual({
      showBarTitle: true,
      showDivider: true,
    });
  });

  it("always shows the bar title when there is no large title", () => {
    expect(topBarState({ hasLargeTitle: false, sentinelVisible: true }).showBarTitle).toBe(true);
    expect(topBarState({ hasLargeTitle: false, sentinelVisible: false }).showBarTitle).toBe(true);
  });
});

describe("listItemElement", () => {
  it("routes in-app hrefs through the Next link", () => {
    expect(listItemElement({ href: "/patient/health" })).toBe("link");
    expect(listItemElement({ href: "/patient/health?tab=records" })).toBe("link");
  });

  it("uses a plain anchor for tel:, mailto: and absolute URLs", () => {
    expect(listItemElement({ href: "tel:911" })).toBe("anchor");
    expect(listItemElement({ href: "mailto:care@example.com" })).toBe("anchor");
    expect(listItemElement({ href: "https://example.com" })).toBe("anchor");
    expect(listItemElement({ href: "//example.com" })).toBe("anchor");
  });

  it("is a button with a handler and static otherwise", () => {
    expect(listItemElement({ onClick: () => {} })).toBe("button");
    expect(listItemElement({})).toBe("static");
  });

  it("is static when disabled, whatever else it has", () => {
    expect(listItemElement({ href: "/patient", disabled: true })).toBe("static");
    expect(listItemElement({ onClick: () => {}, disabled: true })).toBe("static");
  });
});

describe("listItemMinHeight", () => {
  it("is 56px for one line and 72px with a description", () => {
    expect(listItemMinHeight(false)).toBe("var(--m-row)");
    expect(listItemMinHeight(true)).toBe("var(--m-row-2line)");
  });
});

describe("listItemHeightClass", () => {
  it("keeps the phone heights for default rows", () => {
    expect(listItemHeightClass(false)).toBe("min-h-(--m-row)");
    expect(listItemHeightClass(true)).toBe("min-h-(--m-row-2line)");
  });

  it("drops to the doctor desktop heights from lg for compact rows", () => {
    expect(listItemHeightClass(false, "compact")).toBe("min-h-(--m-row) lg:min-h-(--d-row)");
    expect(listItemHeightClass(true, "compact")).toBe("min-h-(--m-row-2line) lg:min-h-(--d-row-2line)");
  });
});
