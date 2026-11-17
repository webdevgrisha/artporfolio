import { describe, expect, it } from "vitest";

import { maxCartLines, quoteBodySchema } from "#modules/cart/schema";
import { maxPrintQuantity } from "#modules/gallery/prints/schema";

const workId = "11111111-1111-4111-8111-111111111111";
const line = { offer: "original", quantity: 1, workId };
const cottonId = "22222222-2222-4222-8222-222222222222";
const smallId = "44444444-4444-4444-8444-444444444444";
const printLine = { paperId: cottonId, sizeId: smallId, offer: "print", quantity: 1, workId };

function isValid(body: unknown): boolean {
  return quoteBodySchema.safeParse(body).success;
}

describe("quoteBodySchema", () => {
  it("takes lines in a currency in use", () => {
    expect(isValid({ currency: "USD", lines: [line] })).toBe(true);
    expect(isValid({ currency: "EUR", lines: [line, printLine] })).toBe(true);
    expect(isValid({ currency: "EUR", lines: [] })).toBe(true);
  });

  it("refuses a currency the site has no price in", () => {
    expect(isValid({ currency: "XYZ", lines: [line] })).toBe(false);
    expect(isValid({ currency: "eur", lines: [line] })).toBe(false);
    expect(isValid({ lines: [line] })).toBe(false);
  });

  it("refuses an offer of a work named twice, which would be counted twice", () => {
    expect(isValid({ currency: "USD", lines: [line, { ...line, quantity: 2 }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [printLine, { ...printLine, quantity: 2 }] })).toBe(
      false,
    );
  });

  it("takes prints of a work of each size on each paper once, and names them for prints alone", () => {
    const rice = { ...printLine, paperId: "33333333-3333-4333-8333-333333333333" };
    const large = { ...printLine, sizeId: "55555555-5555-4555-8555-555555555555" };

    expect(isValid({ currency: "USD", lines: [printLine, rice, large] })).toBe(true);
    expect(isValid({ currency: "USD", lines: [{ ...printLine, paperId: undefined }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...printLine, paperId: "paper" }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...printLine, sizeId: undefined }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, paperId: cottonId }] })).toBe(false);
    expect(isValid({ currency: "USD", lines: [{ ...line, sizeId: smallId }] })).toBe(false);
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
