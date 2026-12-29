import { describe, expect, it } from "vitest";

import { milliseconds } from "@/lib/site/milliseconds";

describe("milliseconds", () => {
  it("reads a time in milliseconds or in seconds, as the build may shorten it", () => {
    expect(milliseconds("800ms")).toBe(800);
    expect(milliseconds(" .8s")).toBe(800);
    expect(milliseconds("1.5s")).toBe(1500);
    expect(milliseconds("0ms")).toBe(0);
  });

  it("is 0 for what is not a time", () => {
    expect(milliseconds("")).toBe(0);
    expect(milliseconds("fast")).toBe(0);
    expect(milliseconds("800")).toBe(0);
  });
});
