import { describe, expect, it } from "vitest";

import {
  PARTNER_OFFERS,
  dismissStorageKey,
  getPartnerOffer,
  type PartnerSlotId,
} from "./partnerCatalog";

describe("partnerCatalog", () => {
  const slots: PartnerSlotId[] = [
    "waiting-room",
    "patient-home",
    "post-consult",
    "medhub-footer",
  ];

  it("provides a contextual partner offer for every approved non-obstructive slot", () => {
    for (const slot of slots) {
      const offer = getPartnerOffer(slot);
      expect(offer).not.toBeNull();
      expect(offer?.slot).toBe(slot);
      expect(offer?.headline.length).toBeGreaterThan(5);
      expect(offer?.badgeLabel).toMatch(/Sponsored|Partner/i);
    }
  });

  it("keeps clinical independence disclaimer on post-consult pharmacy fulfillment", () => {
    const postConsult = PARTNER_OFFERS["post-consult"];
    expect(postConsult.badgeLabel).toBe("Partner service · Optional");
    expect(postConsult.footnote).toMatch(/any licensed pharmacy/i);
  });

  it("generates stable session dismiss keys", () => {
    expect(dismissStorageKey("abc")).toBe("bh:partner-dismissed:v1:abc");
  });
});
