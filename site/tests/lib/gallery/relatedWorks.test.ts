import { describe, expect, it } from "vitest";

import { relatedWorks } from "@/lib/gallery/relatedWorks";

import { workFixture } from "./workFixture";

const sections = [
  { id: "animals", subsections: [{ id: "cats", title: "Cats" }], title: "Animals" },
  { id: "water", subsections: [], title: "Water" },
];
const work = workFixture({ id: "tiger", sectionIds: ["cats", "water"] });
const works = [
  work,
  workFixture({ id: "latest", sectionIds: [] }),
  workFixture({ id: "lion", sectionIds: ["cats"] }),
  workFixture({ id: "elephant", sectionIds: ["animals"] }),
  workFixture({ id: "frog", sectionIds: ["animals", "water"] }),
];

function ids(count: number) {
  return relatedWorks(work, works, sections, count).map(({ id }) => id);
}

describe("relatedWorks", () => {
  it("puts first the works sharing the most sections, a subsection counting for its section, ties in the order of the gallery", () => {
    expect(ids(4)).toEqual(["lion", "frog", "elephant", "latest"]);
  });

  it("leaves the work itself out and gives as many as asked", () => {
    expect(ids(2)).toEqual(["lion", "frog"]);
    expect(ids(10)).not.toContain("tiger");
  });
});
