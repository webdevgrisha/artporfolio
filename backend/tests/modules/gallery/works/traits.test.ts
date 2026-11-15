import { describe, expect, it } from "vitest";

import { orientationOf, sizeClassOf } from "#modules/gallery/works/traits";

describe("orientationOf", () => {
  it("tells a horizontal, a vertical and a square work apart", () => {
    expect(orientationOf({ height: 60, width: 80 })).toBe("horizontal");
    expect(orientationOf({ height: 80, width: 60 })).toBe("vertical");
    expect(orientationOf({ height: 50, width: 50 })).toBe("square");
  });
});

describe("sizeClassOf", () => {
  it("goes by the longer side: up to 50 cm, up to 100 cm, or more", () => {
    expect(sizeClassOf({ height: 30, width: 50 })).toBe("small");
    expect(sizeClassOf({ height: 100, width: 20 })).toBe("medium");
    expect(sizeClassOf({ height: 40, width: 100.5 })).toBe("large");
  });
});
