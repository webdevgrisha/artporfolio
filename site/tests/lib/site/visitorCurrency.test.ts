import { describe, expect, it } from "vitest";

import { currencyOfLanguage } from "@/lib/site/visitorCurrency";

describe("currencyOfLanguage", () => {
  it("takes the currency of the region of the tag", () => {
    expect(currencyOfLanguage("pl-PL")).toBe("PLN");
    expect(currencyOfLanguage("de-AT")).toBe("EUR");
    expect(currencyOfLanguage("en-GB")).toBe("GBP");
  });

  it("takes the likeliest region of a tag without one", () => {
    expect(currencyOfLanguage("pl")).toBe("PLN");
    expect(currencyOfLanguage("en")).toBe("USD");
  });

  it("has none for a tag it cannot read", () => {
    expect(currencyOfLanguage("not a tag")).toBeNull();
  });
});
