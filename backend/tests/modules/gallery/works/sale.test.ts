import { describe, expect, it } from "vitest";

import { lowestPrice, saleStatusOf } from "#modules/gallery/works/sale";

import { priceFixture } from "../../../support/workSummary.js";

const price = { amount: 500, currency: "USD", discountPercent: null } as const;
const size = { width: 30, height: 40 };
const sizeInches = { width: 11.81, height: 15.75 };
const nothing = { edition: null, original: null, print: null };

/** Prints on papers with these quantities left. */
function print(...quantities: number[]) {
  return {
    size,
    papers: quantities.map((quantity, index) => ({
      materialId: `paper${String(index)}`,
      price,
      quantity,
    })),
  };
}

describe("saleStatusOf", () => {
  it("is available while the original is for sale, or a copy or a print on any paper is left", () => {
    expect(saleStatusOf({ ...nothing, original: { status: "available", price } })).toBe(
      "available",
    );
    expect(
      saleStatusOf({ ...nothing, original: { status: "sold", price }, print: print(0, 1) }),
    ).toBe("available");
    expect(saleStatusOf({ ...nothing, print: print(5) })).toBe("available");
    expect(saleStatusOf({ ...nothing, edition: { copies: 30, quantity: 1, price } })).toBe(
      "available",
    );
  });

  it("tells of the original when nothing is for sale", () => {
    expect(saleStatusOf({ ...nothing, original: { status: "reserved", price } })).toBe("reserved");
    expect(
      saleStatusOf({ ...nothing, original: { status: "sold", price: null }, print: print(0) }),
    ).toBe("sold");
  });

  it("is sold for an edition or prints sold out without an original, and not for sale with nothing", () => {
    expect(saleStatusOf({ ...nothing, print: print(0, 0) })).toBe("sold");
    expect(saleStatusOf({ ...nothing, edition: { copies: 30, quantity: 0, price } })).toBe("sold");
    expect(saleStatusOf(nothing)).toBe("notForSale");
  });

  it("is sold for prints left with no paper offered", () => {
    expect(saleStatusOf({ ...nothing, print: print() })).toBe("sold");
  });
});

describe("lowestPrice", () => {
  it("is the lowest of the original, a copy and a print on any paper, after the discount", () => {
    expect(
      lowestPrice({
        ...nothing,
        original: { status: "available", price: priceFixture(400, 50) },
        print: {
          size,
          sizeInches,
          papers: [
            { materialId: "cotton", quantity: 3, price: priceFixture(300) },
            { materialId: "rice", quantity: 1, price: priceFixture(150) },
          ],
        },
      }),
    ).toBe(150);
    expect(
      lowestPrice({ ...nothing, edition: { copies: 30, quantity: 3, price: priceFixture(150) } }),
    ).toBe(150);
  });

  it("is null without a price shown", () => {
    expect(lowestPrice({ ...nothing, original: { status: "sold", price: null } })).toBeNull();
    expect(
      lowestPrice({ ...nothing, edition: { copies: 30, quantity: 0, price: null } }),
    ).toBeNull();
    expect(
      lowestPrice({
        ...nothing,
        print: { size, sizeInches, papers: [{ materialId: "cotton", quantity: 0, price: null }] },
      }),
    ).toBeNull();
    expect(lowestPrice(nothing)).toBeNull();
  });
});
