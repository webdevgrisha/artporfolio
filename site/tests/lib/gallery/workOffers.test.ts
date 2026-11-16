import { describe, expect, it } from "vitest";

import { buyableOffers } from "@/lib/gallery/workOffers";

import { priceFixture } from "./workFixture";

const price = priceFixture(500);

describe("buyableOffers", () => {
  it("gives the original first, then the prints left", () => {
    expect(
      buyableOffers({
        original: { price, status: "available" },
        print: { price: priceFixture(40), quantity: 3 },
      }),
    ).toEqual([
      { available: 1, offer: "original", price },
      { available: 3, offer: "print", price: priceFixture(40) },
    ]);
  });

  it("leaves out an original sold on request, reserved or sold, and prints sold out", () => {
    expect(buyableOffers({ original: { price: null, status: "available" }, print: null })).toEqual(
      [],
    );
    expect(buyableOffers({ original: { price: null, status: "sold" }, print: null })).toEqual([]);
    expect(buyableOffers({ original: null, print: { price: null, quantity: 0 } })).toEqual([]);
  });
});
