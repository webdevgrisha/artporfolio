import { describe, expect, it } from "vitest";

import { lowestPrice, saleStatusOf } from "#modules/gallery/works/sale";

import { priceFixture } from "../../../support/workSummary.js";

const price = { amount: 500, currency: "USD", discountPercent: null } as const;

describe("saleStatusOf", () => {
  it("is available while the original is for sale or a print is left", () => {
    expect(saleStatusOf({ original: { status: "available", price }, print: null })).toBe(
      "available",
    );
    expect(
      saleStatusOf({ original: { status: "sold", price }, print: { quantity: 1, price } }),
    ).toBe("available");
    expect(saleStatusOf({ original: null, print: { quantity: 5, price } })).toBe("available");
  });

  it("tells of the original when nothing is for sale", () => {
    expect(saleStatusOf({ original: { status: "reserved", price }, print: null })).toBe("reserved");
    expect(
      saleStatusOf({ original: { status: "sold", price: null }, print: { quantity: 0, price } }),
    ).toBe("sold");
  });

  it("is sold for prints sold out without an original, and not for sale with nothing", () => {
    expect(saleStatusOf({ original: null, print: { quantity: 0, price } })).toBe("sold");
    expect(saleStatusOf({ original: null, print: null })).toBe("notForSale");
  });
});

describe("lowestPrice", () => {
  it("is the lower of the original and the prints, after the discount", () => {
    expect(
      lowestPrice({
        original: { status: "available", price: priceFixture(400, 50) },
        print: { quantity: 3, price: priceFixture(300) },
      }),
    ).toBe(200);
  });

  it("is null without a price shown", () => {
    expect(lowestPrice({ original: { status: "sold", price: null }, print: null })).toBeNull();
    expect(lowestPrice({ original: null, print: null })).toBeNull();
  });
});
