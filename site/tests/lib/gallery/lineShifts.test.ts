import { describe, expect, it } from "vitest";

import { lineShifts } from "@/lib/gallery/lineShifts";

describe("lineShifts", () => {
  it("moves the lines under a title of one line down to those under a title of two", () => {
    // Title, material, size, year, price: the second title takes a line more.
    const tops = [
      [400, 450, 480, 510, 540],
      [400, 500, 530, 560, 590],
    ];

    expect(lineShifts(tops)).toEqual([
      [0, 50, 0, 0, 0],
      [0, 0, 0, 0, 0],
    ]);
  });

  it("moves each line only by what the lines before it have not", () => {
    // The first card has the longer title, the second the longer material.
    const tops = [
      [400, 500, 530],
      [400, 450, 510],
    ];

    expect(lineShifts(tops)).toEqual([
      [0, 0, 30],
      [0, 50, 0],
    ]);
  });

  it("keeps the place of a line a card lacks, so its next line comes level", () => {
    const tops = [
      [400, 450, 480],
      [400, null, 450],
    ];

    expect(lineShifts(tops)).toEqual([
      [0, 0, 0],
      [0, 0, 30],
    ]);
  });

  it("moves nothing in a row of one card", () => {
    expect(lineShifts([[400, 450, 480]])).toEqual([[0, 0, 0]]);
  });
});
