import { describe, expect, it } from "vitest";

import { maxCartLines, quoteBodySchema } from "#modules/cart/schema";
import { maxPrintQuantity } from "#modules/gallery/works/schema";

const workId = "11111111-1111-4111-8111-111111111111";
const line = { offer: "original", quantity: 1, workId };

function isValid(body: unknown): boolean {
  return quoteBodySchema.safeParse(body).success;
}

describe("quoteBodySchema", () => {
  it("takes lines in a currency in use", () => {
    expect(isValid({ currency: "USD", lines: [line] })).toBe(true);
    expect(isValid({ currency: "EUR", lines: [line, { ...line, offer: "print" }] })).toBe(true);
    expect(isValid({ currency: "EUR", lines: [] })).toBe(true);
  });

  it("refuses a currency the site has no price in", () => {
    expect(isValid({ currency: "XYZ", lines: [line] })).toBe(false);
    expect(isValid({ currency: "eur", lines: [line] })).toBe(false);
    expect(isValid({ lines: [line] })).toBe(false);
  });

  it("refuses an offer of a work named twice, which would be counted twice", () => {
    expect(isValid({ currency: "USD", lines: [line, { ...line, quantity: 2 }] })).toBe(false);
  });

  it("takes a whole quantity of at least one, within the limit", () => {
    expect(isValid({ currency: "USD", lines: [{ ...line, quantity: maxPrintQuantity }] })).toBe(
      true,
    );
    expect(isValid({ currency: "USD", lines: [{ ...line, quantity: 0 }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, quantity: 1.5 }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, quantity: maxPrintQuantity + 1 }] })).toBe(
      false,
    );
  });

  it("refuses an unknown offer, a work not named by its id, a price sent, and too many lines", () => {
    expect(isValid({ currency: "USD", lines: [{ ...line, offer: "poster" }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, workId: "slon" }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, price: 1 }] })).toBe(false);

    const lines = Array.from({ length: maxCartLines + 1 }, (_, index) => ({
      ...line,
      workId: `11111111-1111-4111-8111-${String(index).padStart(12, "0")}`,
    }));

    expect(isValid({ currency: "USD", lines })).toBe(false);
    expect(isValid({ currency: "USD", lines: lines.slice(1) })).toBe(true);
  });
});
