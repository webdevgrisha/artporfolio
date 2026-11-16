import { describe, expect, it } from "vitest";

import { hasItem, withItem } from "@/lib/cart/cartLines";

const original = { offer: "original", quantity: 1, slug: "blue", workId: "w1" } as const;

describe("withItem", () => {
  it("adds one of what is not in the cart, after the rest", () => {
    expect(withItem([original], { offer: "print", slug: "blue", workId: "w1" })).toEqual([
      original,
      { offer: "print", quantity: 1, slug: "blue", workId: "w1" },
    ]);
  });

  it("keeps the cart as it is when it holds the same already", () => {
    const lines = [{ ...original, quantity: 2 }];

    expect(withItem(lines, { offer: "original", slug: "blue", workId: "w1" })).toEqual(lines);
  });

  it("never changes the cart it is given", () => {
    const lines = [original];
    withItem(lines, { offer: "original", slug: "red", workId: "w2" });

    expect(lines).toEqual([original]);
  });
});

describe("hasItem", () => {
  it("tells whether the cart holds what of a work", () => {
    expect(hasItem([original], { offer: "original", workId: "w1" })).toBe(true);
    expect(hasItem([original], { offer: "print", workId: "w1" })).toBe(false);
    expect(hasItem([original], { offer: "original", workId: "w2" })).toBe(false);
  });
});
