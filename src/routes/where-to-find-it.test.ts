import { describe, expect, it } from "vitest";
import { CRYSTAL_BOWTIQUE_URL, VISIT_STORE_MESSAGE } from "./where-to-find-it";

describe("Where to find it", () => {
  it("links Crystal Bowtique to the Bu-ka children's Ramadan calendar product page", () => {
    expect(CRYSTAL_BOWTIQUE_URL).toBe("https://crystalbowtique.co.za/products/bu-ka-children-s-ramadan-calendar?utm_source=bu-ka.co.za&utm_medium=product-links&utm_content=web");
  });
  it("displays the coming soon message for retail stores", () => {
    expect(VISIT_STORE_MESSAGE).toBe("Coming soon…");
  });
});
