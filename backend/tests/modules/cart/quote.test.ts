import { describe, expect, it } from "vitest";

import { type QuotedWork, quoteCart, quoteLine } from "#modules/cart/quote";
import type { CartLine } from "#modules/cart/schema";

import { apiImage } from "../../support/images.js";

const workId = "11111111-1111-4111-8111-111111111111";
const price = { amount: 500, currency: "USD", discountPercent: null } as const;
const rates = { EUR: 0.9 };

function work(changes: Partial<QuotedWork> = {}): QuotedWork {
  return {
    original: { price, status: "available" },
    photo: { ...apiImage("work.png"), alt: "" },
    print: null,
    slug: "slon",
    title: "Слон",
    ...changes,
  };
}

function line(changes: Partial<CartLine> = {}): CartLine {
  return { offer: "original", quantity: 1, workId, ...changes };
}

describe("quoteLine", () => {
  it("prices an original for sale in the currency asked, with its discount", () => {
    const discounted = { ...price, discountPercent: 20 };
    const quoted = quoteLine(
      line(),
      work({ original: { price: discounted, status: "available" } }),
      "USD",
      rates,
    );

    expect(quoted).toMatchObject({
      available: 1,
      quantity: 1,
      status: "ok",
      total: 400,
      unitPrice: { amount: 500, discountPercent: 20, finalAmount: 400 },
      work: { slug: "slon", title: "Слон" },
    });
  });

  it("prices in another currency by the rate, as the work page shows it", () => {
    // 500 × 0.9 = 450, the step of the ladder.
    expect(quoteLine(line(), work(), "EUR", rates).unitPrice).toEqual({
      amount: 450,
      discountPercent: null,
      finalAmount: 450,
    });
  });

  it("holds one original at most", () => {
    expect(quoteLine(line({ quantity: 3 }), work(), "USD", rates)).toMatchObject({
      quantity: 1,
      status: "reduced",
      total: 500,
    });
  });

  it.each([
    ["reserved", { price, status: "reserved" }],
    ["sold", { price, status: "sold" }],
    ["sold on request", { price: null, status: "available" }],
  ] as const)("cannot sell a %s original", (_case, original) => {
    expect(quoteLine(line(), work({ original }), "USD", rates)).toMatchObject({
      available: 0,
      quantity: 0,
      status: "unavailable",
      total: 0,
      unitPrice: null,
      work: { slug: "slon" },
    });
  });

  it("cannot sell an original that is not for sale, nor prints a work has none of", () => {
    expect(quoteLine(line(), work({ original: null }), "USD", rates).status).toBe("unavailable");
    expect(quoteLine(line({ offer: "print" }), work(), "USD", rates).status).toBe("unavailable");
  });

  it("sells the prints left, cutting the quantity to them", () => {
    const printed = work({ print: { price: { ...price, amount: 40 }, quantity: 3 } });

    expect(quoteLine(line({ offer: "print", quantity: 2 }), printed, "USD", rates)).toMatchObject({
      available: 3,
      quantity: 2,
      status: "ok",
      total: 80,
    });
    expect(quoteLine(line({ offer: "print", quantity: 5 }), printed, "USD", rates)).toMatchObject({
      quantity: 3,
      status: "reduced",
      total: 120,
    });
  });

  it("cannot sell prints sold out", () => {
    const soldOut = work({ print: { price, quantity: 0 } });

    expect(quoteLine(line({ offer: "print" }), soldOut, "USD", rates).status).toBe("unavailable");
  });

  it("cannot sell what of a work the site does not show, and has nothing to show of it", () => {
    expect(quoteLine(line(), undefined, "USD", rates)).toMatchObject({
      status: "unavailable",
      work: null,
    });
  });
});

describe("quoteCart", () => {
  it("prices each line in the order sent and adds up their totals", () => {
    const printed = work({ print: { price: { ...price, amount: 40 }, quantity: 10 } });
    const quote = quoteCart(
      {
        currency: "USD",
        lines: [line({ offer: "print", quantity: 2 }), line(), line({ workId: "gone" })],
      },
      new Map([[workId, printed]]),
      rates,
    );

    expect(quote.lines.map(({ offer, status }) => [offer, status])).toEqual([
      ["print", "ok"],
      ["original", "ok"],
      ["original", "unavailable"],
    ]);
    expect(quote).toMatchObject({ currency: "USD", total: 580 });
  });

  it("costs nothing empty", () => {
    expect(quoteCart({ currency: "EUR", lines: [] }, new Map(), rates)).toEqual({
      currency: "EUR",
      lines: [],
      total: 0,
    });
  });
});
