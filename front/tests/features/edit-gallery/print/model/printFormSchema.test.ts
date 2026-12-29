import { describe, expect, it } from "vitest";

import type { GalleryPrint } from "@/entities/gallery";
import { printFormSchema } from "@/features/edit-gallery/print/model/printFormSchema";
import {
  emptyPrintFormValues,
  toPrintFormValues,
} from "@/features/edit-gallery/print/model/printFormValues";
import { printLines } from "@/features/edit-gallery/print/model/printLines";
import type { PrintSizeRow } from "@/features/edit-gallery/print/model/printRows";
import {
  fewestPrintsLeft,
  lowestPrintPrice,
  printsLeft,
} from "@/features/edit-gallery/print/model/printSummary";
import { worksWithoutPrint } from "@/features/edit-gallery/print/model/printsTableView";
import { toPrintBody } from "@/features/edit-gallery/print/model/toPrintBody";

import { fieldErrors } from "../../../../support/schema";

function size(changes: Partial<PrintSizeRow> = {}): PrintSizeRow {
  return {
    id: "small",
    width: "21",
    height: "29,7",
    quantity: "20",
    price: "40",
    discount: "",
    ...changes,
  };
}

const values = {
  workId: "slon",
  published: true,
  papers: [{ paperId: "cotton", sizes: [size()] }],
};

/** The values with the first paper in `sizes`. */
function withSizes(...sizes: PrintSizeRow[]) {
  return { ...values, papers: [{ paperId: "cotton", sizes }] };
}

describe("the print form", () => {
  it("starts with no work and one paper to choose, in one size to type", () => {
    const empty = emptyPrintFormValues();

    expect(empty.workId).toBe("");
    // Shown on the site, as a new work.
    expect(empty.published).toBe(true);
    expect(empty.papers).toEqual([
      { paperId: "", sizes: [expect.objectContaining({ width: "", price: "" })] },
    ]);
    // Each new size has an id of its own, which a retry sends again.
    expect(empty.papers[0]?.sizes[0]?.id).not.toBe(emptyPrintFormValues().papers[0]?.sizes[0]?.id);
  });

  it("saves each paper with its sizes, sides, counts and prices as numbers", () => {
    const large = size({
      id: "large",
      width: "42",
      height: "59,4",
      quantity: " 0 ",
      price: "1 500",
      discount: "10",
    });
    const twoPapers = {
      ...values,
      papers: [
        { paperId: "cotton", sizes: [size(), large] },
        { paperId: "rice", sizes: [size({ id: "rice-small" })] },
      ],
    };

    expect(fieldErrors(printFormSchema, twoPapers)).toEqual({});
    expect(toPrintBody(twoPapers)).toEqual({
      published: true,
      papers: [
        {
          paperId: "cotton",
          sizes: [
            {
              id: "small",
              size: { width: 21, height: 29.7 },
              quantity: 20,
              price: { amount: 40, currency: "USD", discountPercent: null },
            },
            {
              id: "large",
              size: { width: 42, height: 59.4 },
              quantity: 0,
              price: { amount: 1500, currency: "USD", discountPercent: 10 },
            },
          ],
        },
        {
          paperId: "rice",
          sizes: [expect.objectContaining({ id: "rice-small", quantity: 20 })],
        },
      ],
    });
  });

  it("needs a work, and each paper chosen once", () => {
    expect(fieldErrors(printFormSchema, { ...values, workId: "" })).toEqual({
      workId: ["Выберите работу"],
    });
    expect(
      fieldErrors(printFormSchema, {
        ...values,
        papers: [
          { paperId: "", sizes: [size()] },
          { paperId: "cotton", sizes: [size()] },
          { paperId: "cotton", sizes: [size()] },
        ],
      }),
    ).toEqual({
      "papers.0.paperId": ["Выберите бумагу"],
      "papers.2.paperId": ["Эта бумага уже есть"],
    });
  });

  it("needs the sides of each size, once on its paper, a whole count and a price", () => {
    expect(
      fieldErrors(
        printFormSchema,
        withSizes(size({ width: "", height: "0", quantity: "", price: "" })),
      ),
    ).toEqual({
      "papers.0.sizes.0.width": ["Введите размер"],
      "papers.0.sizes.0.height": ["Размер больше нуля"],
      "papers.0.sizes.0.quantity": ["Введите количество"],
      "papers.0.sizes.0.price": ["Введите цену"],
    });
    expect(fieldErrors(printFormSchema, withSizes(size({ quantity: "1001" })))).toEqual({
      "papers.0.sizes.0.quantity": [`Не больше ${(1_000).toLocaleString("ru")}`],
    });
    // «29,7» and «29.7» are the same side.
    expect(
      fieldErrors(printFormSchema, withSizes(size(), size({ id: "same", height: "29.7" }))),
    ).toEqual({ "papers.0.sizes.1.width": ["Этот размер уже есть"] });
  });

  it("takes the same size on two papers", () => {
    expect(
      fieldErrors(printFormSchema, {
        ...values,
        papers: [
          { paperId: "cotton", sizes: [size()] },
          { paperId: "rice", sizes: [size({ id: "rice-small" })] },
        ],
      }),
    ).toEqual({});
  });

  it("shows a saved print and reads it back, and one paper to choose for a print left on none", () => {
    const price = { amount: 40, currency: "USD", discountPercent: null, finalAmount: 40 } as const;
    // A hidden print stays hidden once saved again.
    const print: GalleryPrint = {
      workId: "slon",
      published: false,
      papers: [
        {
          paperId: "cotton",
          sizes: [{ id: "small", size: { width: 21, height: 29.7 }, quantity: 7, price }],
        },
      ],
    };
    const shown = toPrintFormValues(print);

    expect(shown).toEqual({
      workId: "slon",
      published: false,
      papers: [{ paperId: "cotton", sizes: [size({ quantity: "7" })] }],
    });
    expect(toPrintBody(shown).published).toBe(false);
    expect(toPrintBody(shown).papers[0]?.sizes[0]).toEqual({
      id: "small",
      size: { width: 21, height: 29.7 },
      quantity: 7,
      price: { amount: 40, currency: "USD", discountPercent: null },
    });
    expect(toPrintFormValues({ ...print, papers: [] }).papers).toEqual([
      { paperId: "", sizes: [expect.objectContaining({ width: "" })] },
    ]);
  });
});

describe("the table of prints", () => {
  const price = (finalAmount: number) =>
    ({ amount: finalAmount, currency: "USD", discountPercent: null, finalAmount }) as const;
  const sized = (id: string, finalAmount: number, quantity: number) => ({
    id,
    size: { width: 21, height: 29.7 },
    quantity,
    price: price(finalAmount),
  });

  it("sorts a print by its cheapest size and by the size with the fewest left", () => {
    const print = {
      published: true,
      papers: [
        { paperId: "cotton", sizes: [sized("a", 80, 2), sized("b", 40, 3)] },
        { paperId: "rice", sizes: [sized("c", 1500, 0)] },
      ],
    };

    expect(lowestPrintPrice(print)).toEqual(price(40));
    // One size sold out is what the admin looks for, whatever is left of the others.
    expect(fewestPrintsLeft(print)).toBe(0);
    expect(lowestPrintPrice({ published: true, papers: [] })).toBeUndefined();
    expect(fewestPrintsLeft({ published: true, papers: [] })).toBeUndefined();
  });

  it("counts the prints left in all, of every size on every paper, for a phone", () => {
    const print = {
      published: true,
      papers: [
        { paperId: "cotton", sizes: [sized("a", 80, 2), sized("b", 40, 3)] },
        { paperId: "rice", sizes: [sized("c", 1500, 0)] },
      ],
    };

    expect(printsLeft(print)).toBe(5);
    expect(printsLeft({ published: true, papers: [] })).toBe(0);
  });

  it("lists the sizes of a print paper by paper, naming each paper over its first size", () => {
    const print = {
      published: true,
      papers: [
        { paperId: "cotton", sizes: [sized("a", 80, 2), sized("b", 40, 3)] },
        { paperId: "gone", sizes: [sized("c", 1500, 0)] },
      ],
    };
    const papers = [{ id: "cotton", title: "Хлопок" }];

    expect(printLines(print, papers).map(({ id, paperTitle }) => [id, paperTitle])).toEqual([
      ["a", "Хлопок"],
      ["b", null],
      // A paper deleted meanwhile still shows its sizes.
      ["c", "Бумага"],
    ]);
  });

  it("offers a new print of the works without one", () => {
    // Only the ids count.
    const works = [{ id: "slon" }, { id: "tigr" }] as unknown as Parameters<
      typeof worksWithoutPrint
    >[0];

    expect(
      worksWithoutPrint(works, [{ workId: "slon", published: true, papers: [] }]).map(
        ({ id }) => id,
      ),
    ).toEqual(["tigr"]);
  });
});
