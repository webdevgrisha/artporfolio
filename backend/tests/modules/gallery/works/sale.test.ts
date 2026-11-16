import { describe, expect, it } from "vitest";

import { lowestPrice, saleStatusOf } from "#modules/gallery/works/sale";

import { priceFixture } from "../../../support/workSummary.js";

const price = { amount: 500, currency: "USD", discountPercent: null } as const;
const nothing = { edition: null, original: null, print: null };

describe("saleStatusOf", () => {
  it("is available while the original is for sale, or a copy or a print is left", () => {
    expect(saleStatusOf({ ...nothing, original: { status: "available", price } })).toBe(
      "available",
    );
    expect(
      saleStatusOf({
        ...nothing,
        original: { status: "sold", price },
        print: { quantity: 1, price },
      }),
    ).toBe("available");
    expect(saleStatusOf({ ...nothing, print: { quantity: 5, price } })).toBe("available");
    expect(saleStatusOf({ ...nothing, edition: { copies: 30, quantity: 1, price } })).toBe(
      "available",
    );
  });

  it("tells of the original when nothing is for sale", () => {
    expect(saleStatusOf({ ...nothing, original: { status: "reserved", price } })).toBe("reserved");
    expect(
      saleStatusOf({
        ...nothing,
        original: { status: "sold", price: null },
        print: { quantity: 0, price },
      }),
    ).toBe("sold");
  });

  it("is sold for an edition or prints sold out without an original, and not for sale with nothing", () => {
    expect(saleStatusOf({ ...nothing, print: { quantity: 0, price } })).toBe("sold");
    expect(saleStatusOf({ ...nothing, edition: { copies: 30, quantity: 0, price } })).toBe("sold");
    expect(saleStatusOf(nothing)).toBe("notForSale");
  });
});

describe("lowestPrice", () => {
  it("is the lowest of the original, a copy and the prints, after the discount", () => {
    expect(
      lowestPrice({
        ...nothing,
        original: { status: "available", price: priceFixture(400, 50) },
        print: { quantity: 3, price: priceFixture(300) },
      }),
    ).toBe(200);
    expect(
      lowestPrice({ ...nothing, edition: { copies: 30, quantity: 3, price: priceFixture(150) } }),
    ).toBe(150);
  });

  it("is null without a price shown", () => {
    expect(lowestPrice({ ...nothing, original: { status: "sold", price: null } })).toBeNull();
    expect(
      lowestPrice({ ...nothing, edition: { copies: 30, quantity: 0, price: null } }),
    ).toBeNull();
    expect(lowestPrice(nothing)).toBeNull();
  });
});
