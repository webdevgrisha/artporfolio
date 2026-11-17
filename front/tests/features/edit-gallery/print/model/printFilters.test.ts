import { describe, expect, it } from "vitest";

import { createPrintFilters } from "@/features/edit-gallery/print/model/printFilters";
import { toPrintRows } from "@/features/edit-gallery/print/model/printsTableView";

const price = { amount: 40, currency: "USD", discountPercent: null, finalAmount: 40 } as const;

function sized(id: string, quantity: number) {
  return { id, size: { width: 21, height: 29.7 }, quantity, price };
}

const papers = [
  { id: "cotton", title: "Хлопковая бумага" },
  { id: "rice", title: "Рисовая бумага" },
];
// Only the ids and the titles count.
const works = ["slon", "sova"].map((id) => ({ id, title: id })) as unknown as Parameters<
  typeof toPrintRows
>[1];
const rows = toPrintRows(
  [
    {
      workId: "slon",
      published: true,
      papers: [
        { paperId: "cotton", sizes: [sized("a", 2)] },
        { paperId: "rice", sizes: [sized("b", 0)] },
      ],
    },
    { workId: "sova", published: false, papers: [{ paperId: "cotton", sizes: [sized("c", 5)] }] },
  ],
  works,
  papers,
);
const [byPaper, byStock] = createPrintFilters(papers);

/** The ids of the rows the filter keeps for the value. */
function kept(filter: typeof byPaper, value: string) {
  return rows.filter((row) => filter?.matches(row, value)).map(({ id }) => id);
}

describe("the filters of the prints", () => {
  it("keeps the prints made on the paper, whatever else they are on", () => {
    expect(byPaper?.options.map(({ label }) => label)).toEqual([
      "Хлопковая бумага",
      "Рисовая бумага",
    ]);
    expect(kept(byPaper, "cotton")).toEqual(["slon", "sova"]);
    expect(kept(byPaper, "rice")).toEqual(["slon"]);
  });

  it("keeps the prints with a size sold out on any paper, or those with every size left", () => {
    expect(kept(byStock, "soldOut")).toEqual(["slon"]);
    expect(kept(byStock, "inStock")).toEqual(["sova"]);
  });
});
