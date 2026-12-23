import { describe, expect, it } from "vitest";
import { CRYSTAL_BOWTIQUE_URL, RETAILERS, SERVICE_STATIONS, STOCK_NOTICE } from "./where-to-find-it";

describe("Where to find it", () => {
  it("links Crystal Bowtique to the Bu-ka children's Ramadan calendar product page", () => {
    expect(CRYSTAL_BOWTIQUE_URL).toBe("https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar?utm_source=bu-ka.co.za&utm_medium=product-links&utm_content=web");
  });
  it("lists exactly the three confirmed retailers in order", () => {
    expect(RETAILERS.map(({ name, address, cta, url }) => ({ name, address, cta, url }))).toEqual([
      { name: "Atlas Trading Company", address: "104 Wale Street, Cape Town", cta: "Visit website", url: "https://www.atlastradingonline.com" },
      { name: "Big Boy Crockery", address: "355 Imam Haron Rd., Lansdowne, Cape Town", cta: "Visit website", url: "https://www.bigboycrockery.co.za" },
      { name: "Social Select Café", address: "30A Plantation Rd., Wetton, Cape Town", cta: "Visit Instagram", url: "https://www.instagram.com/social_select_cpt?utm_source=ig_web_button_share_sheet&hvrq=ZDNlZDc0MzIxNw==" },
    ]);
  });
  it("gives each retailer its confirmed phone number with an international tel link", () => {
    expect(RETAILERS.map(({ phone, tel }) => ({ phone, tel }))).toEqual([
      { phone: "+27 21 423 4361", tel: "tel:+27214234361" },
      { phone: "+27 21 696 8445", tel: "tel:+27216968445" },
      { phone: "+27 67 827 8768", tel: "tel:+27678278768" },
    ]);
    for (const r of RETAILERS) expect(r.tel).toMatch(/^tel:\+27\d{9}$/);
  });
  it("lists only Campground Motors as a service station", () => {
    expect(SERVICE_STATIONS).toEqual([
      { brand: "SHELL", name: "Campground Motors", address: "55 Campground Rd., Rondebosch", phone: "+27 21 685 4030", tel: "tel:+27216854030" },
    ]);
  });
  it("shows the exact stock availability notice", () => {
    expect(STOCK_NOTICE).toBe("Stock Levels vary by store. It may help to call ahead before you visit.");
  });
});
