import type { DocumentSnapshot } from "firebase-admin/firestore";
import { Timestamp } from "firebase-admin/firestore";
import { describe, expect, it, vi } from "vitest";

vi.mock("#modules/gallery/works/document", () => ({
  readWork: (snapshot: DocumentSnapshot) => snapshot.data(),
}));

import { worksInOrder } from "#modules/gallery/works/order";

function snapshot(id: string, year: number, month: number, createdAt: string) {
  const work = { createdAt: Timestamp.fromDate(new Date(createdAt)), month, year };

  return { data: () => work, exists: true, id } as unknown as DocumentSnapshot;
}

function ids(docs: DocumentSnapshot[]): string[] {
  return worksInOrder(docs).map(({ id }) => id);
}

describe("worksInOrder", () => {
  it("puts the latest month first, then the latest created", () => {
    const docs = [
      snapshot("a", 2025, 12, "2026-01-01T00:00:00.000Z"),
      snapshot("b", 2026, 3, "2026-01-01T00:00:00.000Z"),
      snapshot("c", 2026, 3, "2026-02-01T00:00:00.000Z"),
    ];

    expect(ids(docs)).toEqual(["c", "b", "a"]);
  });

  it("orders works of one month created in one millisecond by id, whatever order they come in", () => {
    const first = snapshot(
      "11111111-1111-4111-8111-111111111111",
      2026,
      3,
      "2026-01-01T00:00:00.000Z",
    );
    const second = snapshot(
      "22222222-2222-4222-8222-222222222222",
      2026,
      3,
      "2026-01-01T00:00:00.000Z",
    );

    expect(ids([first, second])).toEqual(ids([second, first]));
    expect(ids([second, first])).toEqual([first.id, second.id]);
  });
});
