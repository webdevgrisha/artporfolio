import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import {
  maxPrintPapers,
  maxPrintQuantity,
  maxPrintSizes,
  printBodySchema,
} from "#modules/gallery/prints/schema";

const price = { amount: 40, currency: "USD", discountPercent: null };

/** A size of a print: 30 × 40 cm, 10 left, at `price`, changed by `changes`. */
function size(changes: Record<string, unknown> = {}) {
  return { id: randomUUID(), size: { width: 30, height: 40 }, quantity: 10, price, ...changes };
}

/** A paper of a print in `sizes`. */
function paper(...sizes: unknown[]) {
  return { paperId: randomUUID(), sizes };
}

/** Whether a shown print with `body`, its papers, is valid. */
function isValid(body: object): boolean {
  return printBodySchema.safeParse({ published: true, ...body }).success;
}

/** Whether a print on one paper in one size, changed by `changes`, is valid. */
function isValidSize(changes: Record<string, unknown>): boolean {
  return isValid({ papers: [paper(size(changes))] });
}

describe("print body", () => {
  it("takes papers, each in sizes with how many are left and a price", () => {
    expect(
      isValid({
        papers: [paper(size()), paper(size(), size({ size: { width: 50, height: 70 } }))],
      }),
    ).toBe(true);
    expect(isValidSize({ quantity: 0 })).toBe(true);
    expect(isValidSize({ quantity: maxPrintQuantity })).toBe(true);
    expect(isValidSize({ quantity: maxPrintQuantity + 1 })).toBe(false);
    expect(isValidSize({ quantity: -1 })).toBe(false);
    expect(isValidSize({ quantity: 1.5 })).toBe(false);
    expect(isValidSize({ price: null })).toBe(false);
    expect(isValidSize({ id: "small" })).toBe(false);
  });

  it("takes sides in centimetres as a work is sized", () => {
    expect(isValidSize({ size: { width: 29.7, height: 42 } })).toBe(true);
    expect(isValidSize({ size: { width: 0, height: 42 } })).toBe(false);
    expect(isValidSize({ size: { width: 29.701, height: 42 } })).toBe(false);
    expect(isValidSize({ size: undefined })).toBe(false);
  });

  it("refuses a price that leaves nothing to pay", () => {
    expect(isValidSize({ price: { ...price, amount: 1, discountPercent: 99 } })).toBe(false);
  });

  it("takes one paper at least, each named once, within the limit", () => {
    const papers = Array.from({ length: maxPrintPapers + 1 }, () => paper(size()));
    const [first] = papers;

    expect(isValid({ papers: papers.slice(1) })).toBe(true);
    expect(isValid({ papers })).toBe(false);
    expect(isValid({ papers: [] })).toBe(false);
    expect(isValid({ papers: [first, { ...paper(size()), paperId: first?.paperId }] })).toBe(false);
    expect(isValid({ papers: [{ ...paper(size()), paperId: "cotton" }] })).toBe(false);
  });

  it("takes one size at least on a paper, each once, within the limit", () => {
    const sizes = Array.from({ length: maxPrintSizes + 1 }, (_, index) =>
      size({ size: { width: 10 + index, height: 40 } }),
    );

    expect(isValid({ papers: [paper(...sizes.slice(1))] })).toBe(true);
    expect(isValid({ papers: [paper(...sizes)] })).toBe(false);
    expect(isValid({ papers: [paper()] })).toBe(false);
    expect(isValid({ papers: [paper(size(), size({ quantity: 3 }))] })).toBe(false);
  });

  it("takes the same size on two papers, but the id of a size once in the whole print", () => {
    const small = size();

    expect(isValid({ papers: [paper(small), paper(size())] })).toBe(true);
    expect(isValid({ papers: [paper(small), paper(small)] })).toBe(false);
  });

  it("is shown or hidden, as said", () => {
    const papers = [paper(size())];

    expect(isValid({ papers, published: false })).toBe(true);
    expect(printBodySchema.safeParse({ papers }).success).toBe(false);
    expect(isValid({ papers, published: "yes" })).toBe(false);
  });

  it("rejects unknown fields", () => {
    expect(isValid({ papers: [paper(size())], workId: randomUUID() })).toBe(false);
    expect(isValid({ papers: [paper(size({ sizeInches: { width: 1, height: 1 } }))] })).toBe(false);
  });
});
