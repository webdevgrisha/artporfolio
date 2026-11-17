import { describe, expect, it } from "vitest";

import { lowestPrice, saleStatusOf } from "#modules/gallery/works/sale";

import { priceFixture } from "../../../support/workSummary.js";

const price = { amount: 500, currency: "USD", discountPercent: null } as const;
const size = { width: 30, height: 40 };
const sizeInches = { width: 11.81, height: 15.75 };
const nothing = { edition: null, original: null, print: null };

/** A print on papers, each in one size, with these quantities left. */
function print(...quantities: number[]) {
  return {
    published: true,
    papers: quantities.map((quantity, index) => ({
      paperId: `paper${String(index)}`,
      sizes: [{ id: `size${String(index)}`, size, price, quantity }],
    })),
  };
}

/** A size of a print as the API returns it, at `price` with `quantity` left. */
function printSize(price: ReturnType<typeof priceFixture> | null, quantity: number) {
  return { id: "size", size, sizeInches, price, quantity };
}

describe("saleStatusOf", () => {
  it("is available while the original is for sale, or a copy or a print of any size is left", () => {
    expect(saleStatusOf({ ...nothing, original: { status: "available", price } })).toBe(
      "available",
    );
    expect(
      saleStatusOf({ ...nothing, original: { status: "sold", price }, print: print(0, 1) }),
    ).toBe("available");
    expect(saleStatusOf({ ...nothing, print: print(5) })).toBe("available");
    expect(
      saleStatusOf({
        ...nothing,
        print: {
          published: true,
          papers: [
            { paperId: "cotton", sizes: [...print(0, 2).papers.flatMap(({ sizes }) => sizes)] },
          ],
        },
      }),
    ).toBe("available");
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

  it("is sold for an edition or a print sold out without an original, and not for sale with nothing", () => {
    expect(saleStatusOf({ ...nothing, print: print(0, 0) })).toBe("sold");
    expect(saleStatusOf({ ...nothing, edition: { copies: 30, quantity: 0, price } })).toBe("sold");
    expect(saleStatusOf(nothing)).toBe("notForSale");
  });
});

describe("lowestPrice", () => {
  it("is the lowest of the original, a copy and a print of any size on any paper, after the discount", () => {
    expect(
      lowestPrice({
        ...nothing,
        original: { status: "available", price: priceFixture(400, 50) },
        print: {
          published: true,
          papers: [
            { paperId: "cotton", sizes: [printSize(priceFixture(300), 3)] },
            {
              paperId: "rice",
              sizes: [printSize(priceFixture(250), 1), printSize(priceFixture(150), 1)],
            },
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
        print: { published: true, papers: [{ paperId: "cotton", sizes: [printSize(null, 0)] }] },
      }),
    ).toBeNull();
    expect(lowestPrice(nothing)).toBeNull();
  });
});
