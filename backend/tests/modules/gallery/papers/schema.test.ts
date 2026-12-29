import { randomUUID } from "node:crypto";

import { describe, expect, it } from "vitest";

import { galleryPapersBodySchema, maxPapers } from "#modules/gallery/papers/schema";

function paper(title: string) {
  return { id: randomUUID(), title };
}

function issuesOf(papers: unknown): { message: string; path: PropertyKey[] }[] {
  const result = galleryPapersBodySchema.safeParse({ papers });

  return result.success ? [] : result.error.issues.map(({ message, path }) => ({ message, path }));
}

describe("gallery papers body", () => {
  it("trims the titles", () => {
    const cotton = paper("  Хлопковая ");

    expect(galleryPapersBodySchema.parse({ papers: [cotton] })).toEqual({
      papers: [{ id: cotton.id, title: "Хлопковая" }],
    });
  });

  it("takes no papers at all", () => {
    expect(issuesOf([])).toEqual([]);
  });

  it("needs a title of up to 50 characters", () => {
    expect(issuesOf([paper("  ")])).toHaveLength(1);
    expect(issuesOf([paper("a".repeat(50))])).toEqual([]);
    expect(issuesOf([paper("a".repeat(51))])).toHaveLength(1);
  });

  it("needs a uuid for each paper, used once", () => {
    const cotton = paper("Хлопковая");

    expect(issuesOf([{ ...cotton, id: "cotton" }])).toHaveLength(1);
    expect(issuesOf([cotton, { ...paper("Рисовая"), id: cotton.id }])).toEqual([
      { message: "Each id must appear once", path: ["papers", 1, "id"] },
    ]);
  });

  it("points at a title used twice, whatever the case", () => {
    expect(issuesOf([paper("Хлопковая"), paper("ХЛОПКОВАЯ")])).toEqual([
      { message: "Another paper has this title", path: ["papers", 1, "title"] },
    ]);
  });

  it(`takes up to ${maxPapers} papers`, () => {
    const papers = Array.from({ length: maxPapers }, (_, index) => paper(`${index}`));

    expect(issuesOf(papers)).toEqual([]);
    expect(issuesOf([...papers, paper("ещё")])).toHaveLength(1);
  });

  it("rejects unknown fields", () => {
    expect(issuesOf([{ ...paper("Хлопковая"), color: "blue" }])).toHaveLength(1);
  });
});
