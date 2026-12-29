import { describe, expect, it } from "vitest";

import { personSize, sofaSize, wallScene } from "@/lib/gallery/wallScene";

describe("wallScene", () => {
  it("hangs a work with its middle at the height of the eyes over the middle of the sofa", () => {
    const { sofa, work } = wallScene({ width: 80, height: 60 });

    expect(work.bottom + work.height / 2).toBe(145);
    expect(work.start + work.width / 2).toBe(sofa.start + sofa.width / 2);
  });

  it("keeps a tall work clear of the back of the sofa", () => {
    const { work } = wallScene({ width: 120, height: 200 });

    expect(work.bottom).toBe(sofaSize.height + 25);
  });

  it("stands the person beside the work and the sofa, on the floor", () => {
    const { person, sofa, work } = wallScene({ width: 300, height: 150 });

    expect(person.bottom).toBe(0);
    expect(person.height).toBe(personSize.height);
    expect(person.start).toBeGreaterThan(work.start + work.width);
    expect(person.start).toBeGreaterThan(sofa.start + sofa.width);
  });

  it("shows as much of the wall as everything on it needs, and no more for a small work", () => {
    const small = wallScene({ width: 20, height: 30 });
    const large = wallScene({ width: 300, height: 220 });

    expect(small.height).toBe(personSize.height + 40);
    expect(large.height).toBe(large.work.bottom + large.work.height + 40);
    expect(large.width).toBeGreaterThan(small.width);
    expect(small.work.start).toBeGreaterThan(0);
  });
});
