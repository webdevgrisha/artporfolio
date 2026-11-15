import { describe, expect, it } from "vitest";

import { formatLength } from "@/lib/text/formatLength";

describe("formatLength", () => {
  it("writes centimetres as they are and inches rounded to a whole one", () => {
    expect(formatLength(170, "centimeter", "en")).toBe("170 cm");
    expect(formatLength(170, "inch", "en")).toBe("67 in");
  });

  it("writes the unit as the language does", () => {
    expect(formatLength(200, "centimeter", "ru")).toBe("200 см");
  });
});
