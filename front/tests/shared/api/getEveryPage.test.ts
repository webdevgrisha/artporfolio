import { HttpResponse, http as mswHttp } from "msw/http";
import { describe, expect, it } from "vitest";
import { z } from "zod";

import { getEveryPage } from "@/shared/api/getEveryPage";

import { server } from "../../support/server";

const pageSchema = z.object({ items: z.array(z.number()), total: z.number() });

/** A list of 250 numbers from 1, given in pages as the API gives them. */
function serveNumbers() {
  const asked: string[] = [];

  server.use(
    mswHttp.get("/api/numbers", ({ request }) => {
      const { searchParams } = new URL(request.url);
      const page = Number(searchParams.get("page"));
      const perPage = Number(searchParams.get("perPage"));
      const start = (page - 1) * perPage;
      const items = Array.from({ length: 250 }, (_, index) => index + 1).slice(
        start,
        start + perPage,
      );

      asked.push(searchParams.toString());
      return HttpResponse.json({ items, total: 250 });
    }),
  );

  return asked;
}

describe("getEveryPage", () => {
  it("reads every page of the list, by the most items a page may have, in order", async () => {
    const asked = serveNumbers();

    const numbers = await getEveryPage({
      items: (page) => page.items,
      path: "/numbers",
      schema: pageSchema,
    });

    expect(numbers).toHaveLength(250);
    expect(numbers.at(0)).toBe(1);
    expect(numbers.at(-1)).toBe(250);
    expect(asked.toSorted()).toEqual([
      "page=1&perPage=100",
      "page=2&perPage=100",
      "page=3&perPage=100",
    ]);
  });

  it("reads one page of an empty list", async () => {
    server.use(mswHttp.get("/api/numbers", () => HttpResponse.json({ items: [], total: 0 })));

    await expect(
      getEveryPage({ items: (page) => page.items, path: "/numbers", schema: pageSchema }),
    ).resolves.toEqual([]);
  });
});
