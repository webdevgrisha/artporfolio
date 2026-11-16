import { describe, expect, it } from "vitest";

import { hasWork, withWork } from "@/lib/cart/cartLines";

const line = { workId: "w1", slug: "blue", quantity: 1 };

describe("withWork", () => {
  it("adds one of a work not in the cart, after the others", () => {
    expect(withWork([line], "w2", "red")).toEqual([
      line,
      { workId: "w2", slug: "red", quantity: 1 },
    ]);
  });

  it("keeps the cart as it is when the work is in it already", () => {
    const lines = [{ ...line, quantity: 2 }];

    expect(withWork(lines, "w1", "blue")).toEqual(lines);
  });

  it("never changes the cart it is given", () => {
    const lines = [line];
    withWork(lines, "w2", "red");

    expect(lines).toEqual([line]);
  });
});

describe("hasWork", () => {
  it("tells whether a work is in the cart", () => {
    expect(hasWork([line], "w1")).toBe(true);
    expect(hasWork([line], "w2")).toBe(false);
    expect(hasWork([], "w1")).toBe(false);
  });
});
