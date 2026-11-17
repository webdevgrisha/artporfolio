import { describe, expect, it } from "vitest";

import { ownGroups, usageByItem, usageByItemInFields } from "#modules/gallery/works/usage";

describe("usageByItem", () => {
  const groups = ownGroups(new Set(["oil", "canvas", "paper"]));

  it("counts the works that name each item, and those that name nothing else", () => {
    expect(usageByItem([["oil", "canvas"], ["oil"], ["paper"]], groups)).toEqual({
      canvas: { count: 1, onlyCount: 0 },
      oil: { count: 2, onlyCount: 1 },
      paper: { count: 1, onlyCount: 1 },
    });
  });

  it("ignores an id that is not in the list", () => {
    expect(usageByItem([["oil", "deleted"]], groups).oil).toEqual({ count: 1, onlyCount: 1 });
  });

  it("counts a work once for an item that covers several of its ids", () => {
    const sections = new Map([
      ["animals", new Set(["animals", "birds", "cats"])],
      ["birds", new Set(["birds"])],
      ["cats", new Set(["cats"])],
      ["plants", new Set(["plants"])],
    ]);

    expect(
      usageByItem(
        [
          ["birds", "cats"],
          ["birds", "plants"],
        ],
        sections,
      ),
    ).toEqual({
      animals: { count: 2, onlyCount: 1 },
      birds: { count: 2, onlyCount: 0 },
      cats: { count: 1, onlyCount: 0 },
      plants: { count: 1, onlyCount: 0 },
    });
  });
});

describe("usageByItemInFields", () => {
  const groups = ownGroups(new Set(["oil", "canvas", "cotton", "rice"]));

  it("counts a work once for an item any of its fields names", () => {
    expect(usageByItemInFields([[["canvas"], ["canvas"]]], groups).canvas).toEqual({
      count: 1,
      onlyCount: 1,
    });
  });

  it("counts for onlyCount a work with a field that would be left with none", () => {
    // Made of oil on canvas, printed on cotton and rice; then printed on cotton alone.
    const usage = usageByItemInFields(
      [
        [
          ["oil", "canvas"],
          ["cotton", "rice"],
        ],
        [["oil", "canvas"], ["cotton"]],
      ],
      groups,
    );

    expect(usage.cotton).toEqual({ count: 2, onlyCount: 1 });
    expect(usage.oil).toEqual({ count: 2, onlyCount: 0 });
  });

  it("leaves an empty field out, as of a work without prints", () => {
    expect(usageByItemInFields([[["oil"], []]], groups).oil).toEqual({ count: 1, onlyCount: 1 });
  });
});
