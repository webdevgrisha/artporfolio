import { describe, expect, it } from "vitest";

import { newSlug } from "#shared/text/slug";

const none = new Set<string>();

describe("newSlug", () => {
  it("writes a Russian title in Latin letters, its words joined by hyphens", () => {
    expect(newSlug("Ёжик в тумане", none, "item")).toBe("yozhik-v-tumane");
  });

  it("leaves out punctuation and keeps digits", () => {
    expect(newSlug("Щука — 2024!", none, "item")).toBe("schuka-2024");
  });

  it("cuts a long title to 60 characters, without a hyphen at the end", () => {
    const slug = newSlug("Очень длинное название проекта ".repeat(4), none, "item");

    expect(slug.length).toBeLessThanOrEqual(60);
    expect(slug).not.toMatch(/-$/u);
    expect(slug.startsWith("ochen-dlinnoe-nazvanie-proekta-")).toBe(true);
  });

  it("gives the fallback when the title has no letters or digits", () => {
    expect(newSlug("🦋", none, "project")).toBe("project");
  });

  it("numbers a slug taken, from 2, to the first free number", () => {
    expect(newSlug("Слон", new Set(["slon"]), "item")).toBe("slon-2");
    expect(newSlug("Слон", new Set(["slon", "slon-2"]), "item")).toBe("slon-3");
  });
});
