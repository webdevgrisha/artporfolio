import { describe, expect, it } from "vitest";

import { formatSize } from "@/lib/text/formatSize";

describe("formatSize", () => {
  it("writes the width, then the height with the unit once", () => {
    expect(formatSize({ height: 60, width: 80 }, "centimeter", "en")).toBe("80 × 60 cm");
    expect(formatSize({ height: 23.62, width: 31.5 }, "inch", "en")).toBe("31.5 × 23.62 in");
  });

  it("writes the numbers as the language does", () => {
    expect(formatSize({ height: 1200, width: 29.7 }, "centimeter", "de")).toBe("29,7 × 1.200 cm");
  });
});
