import { describe, expect, it } from "vitest";
import { CRYSTAL_BOWTIQUE_URL, RETAILERS } from "./where-to-find-it";

describe("Where to find it", () => {
  it("links Crystal Bowtique to the Bu-ka children's Ramadan calendar product page", () => {
    expect(CRYSTAL_BOWTIQUE_URL).toBe("https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar?utm_source=bu-ka.co.za&utm_medium=product-links&utm_content=web");
  });
  it("lists exactly the three confirmed retailers in order", () => {
    expect(RETAILERS.map(({ name, address, cta, url }) => ({ name, address, cta, url }))).toEqual([
      { name: "Atlas Trading Company", address: "104 Wale Street, Cape Town", cta: "Visit website", url: "https://www.atlastradingonline.com" },
      { name: "Big Boy Crockery", address: "355 Imam Haron Rd., Lansdowne, Cape Town", cta: "Visit website", url: "https://www.bigboycrockery.co.za" },
      { name: "Social Select Café", address: "3B Plantation Rd, Wetton, Cape Town", cta: "Visit Instagram", url: "https://www.instagram.com/social_select_cpt?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==" },
    ]);
  });
});
