import { describe, expect, it } from "vitest";

import type { PrintPaperRow, PrintSizeRow } from "@/features/edit-gallery/print/model/printRows";
import {
  hasSize,
  withoutSize,
  withPaperCopied,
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

describe("withPaperCopied", () => {
  it("copies the sides and prices to a paper to choose, under new ids, without the stock", () => {
    const copied = withPaperCopied(papers, 0).at(-1);

    expect(copied?.paperId).toBe("");
    expect(
      copied?.sizes.map(({ width, height, price, quantity }) => [width, height, price, quantity]),
    ).toEqual([
      ["21", "29,7", "40", ""],
      ["29,7", "42", "40", ""],
    ]);
    expect(copied?.sizes.map(({ id }) => id)).not.toContain("a4");
  });
});

describe("hasSize", () => {
  it("finds a size however its sides are typed", () => {
    expect(hasSize(papers[0]?.sizes ?? [], "29.7", "42.0")).toBe(true);
    expect(hasSize(papers[0]?.sizes ?? [], "42", "29,7")).toBe(false);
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
