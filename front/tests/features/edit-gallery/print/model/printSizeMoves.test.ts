import { describe, expect, it } from "vitest";

import type { PrintPaperRow, PrintSizeRow } from "@/features/edit-gallery/print/model/printRows";
import {
  withoutSize,
  withSizeDuplicated,
  withSizeMoved,
  withSizeOnPaper,
} from "@/features/edit-gallery/print/model/printSizeMoves";
import { toPrintBody } from "@/features/edit-gallery/print/model/toPrintBody";

function size(id: string, width = "21", height = "29,7"): PrintSizeRow {
  return { id, width, height, quantity: "5", price: "40", discount: "" };
}

const papers: PrintPaperRow[] = [
  { paperId: "cotton", sizes: [size("a4"), size("a3", "29,7", "42")] },
  { paperId: "rice", sizes: [size("rice-a4")] },
];

const ids = (rows: readonly PrintPaperRow[]) =>
  rows.map(({ paperId, sizes }) => [paperId, sizes.map(({ id }) => id)]);

describe("withSizeOnPaper", () => {
  it("adds the size at the end of its paper", () => {
    expect(ids(withSizeOnPaper(papers, "rice", size("new")))).toEqual([
      ["cotton", ["a4", "a3"]],
      ["rice", ["rice-a4", "new"]],
    ]);
  });

  it("puts the size on a paper of its own when the print is not on it", () => {
    expect(ids(withSizeOnPaper(papers, "watercolor", size("new"))).at(-1)).toEqual([
      "watercolor",
      ["new"],
    ]);
  });
});

describe("withoutSize", () => {
  it("drops a paper left with no size", () => {
    expect(ids(withoutSize(papers, 1, 0))).toEqual([["cotton", ["a4", "a3"]]]);
  });
});

describe("withSizeMoved", () => {
  it("moves a size to the sizes of the paper chosen", () => {
    expect(ids(withSizeMoved(papers, 0, 1, "rice"))).toEqual([
      ["cotton", ["a4"]],
      ["rice", ["rice-a4", "a3"]],
    ]);
  });

  it("changes the paper in place for its only size, so the line keeps its place", () => {
    expect(ids(withSizeMoved(papers, 1, 0, "watercolor"))).toEqual([
      ["cotton", ["a4", "a3"]],
      ["watercolor", ["rice-a4"]],
    ]);
  });

  it("makes a paper of its own for a size taken from a paper with others", () => {
    expect(ids(withSizeMoved(papers, 0, 0, "watercolor"))).toEqual([
      ["cotton", ["a3"]],
      ["rice", ["rice-a4"]],
      ["watercolor", ["a4"]],
    ]);
  });
});

describe("withSizeMoved on a paper not chosen yet", () => {
  const copied: PrintPaperRow[] = [...papers, { paperId: "", sizes: [size("x"), size("y")] }];

  it("chooses the paper for all its sizes", () => {
    expect(ids(withSizeMoved(copied, 2, 0, "watercolor")).at(-1)).toEqual([
      "watercolor",
      ["x", "y"],
    ]);
  });

  it("joins all its sizes to a paper the print is on already", () => {
    expect(ids(withSizeMoved(copied, 2, 1, "rice"))).toEqual([
      ["cotton", ["a4", "a3"]],
      ["rice", ["rice-a4", "x", "y"]],
    ]);
  });
});

describe("withSizeDuplicated", () => {
  it("copies a size to no paper yet, under a new id, its sides and price kept, its stock not", () => {
    const { papers: next, sizeId } = withSizeDuplicated(papers, 0, 1);
    const copy = next.at(-1);

    expect(copy?.paperId).toBe("");
    expect(
      copy?.sizes.map(({ height, id, price, quantity, width }) => [
        id,
        width,
        height,
        price,
        quantity,
      ]),
    ).toEqual([[sizeId, "29,7", "42", "40", ""]]);
    expect(sizeId).not.toBe("a3");
  });

  it("joins the sizes with no paper yet", () => {
    const once = withSizeDuplicated(papers, 0, 0).papers;
    const twice = withSizeDuplicated(once, 0, 1).papers;

    expect(twice.filter(({ paperId }) => paperId === "")).toHaveLength(1);
    expect(twice.at(-1)?.sizes).toHaveLength(2);
  });
});

describe("toPrintBody", () => {
  it("sends the sizes of each paper from the smallest sheet", () => {
    const body = toPrintBody({
      workId: "slon",
      published: true,
      papers: [
        {
          paperId: "cotton",
          sizes: [size("a3", "29,7", "42"), size("a4"), size("a5", "14,8", "21")],
        },
      ],
    });

    expect(body.papers[0]?.sizes.map(({ id }) => id)).toEqual(["a5", "a4", "a3"]);
  });
});
