import { describe, expect, it } from "vitest";

import { originalPrice } from "@/lib/gallery/originalPrice";

import { priceFixture } from "./workFixture";

const price = priceFixture(500);

describe("originalPrice", () => {
  it("gives the price of an original for sale", () => {
    expect(originalPrice({ original: { price, status: "available" } })).toEqual(price);
  });

  it("gives none for an original sold on request, reserved, sold or not for sale", () => {
    expect(originalPrice({ original: { price: null, status: "available" } })).toBeNull();
    expect(originalPrice({ original: { price, status: "reserved" } })).toBeNull();
    expect(originalPrice({ original: { price: null, status: "sold" } })).toBeNull();
    expect(originalPrice({ original: null })).toBeNull();
  });
});
