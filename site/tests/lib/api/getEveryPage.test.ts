import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";

import { getEveryPage } from "@/lib/api/getEveryPage";

const schema = z.object({ items: z.array(z.number()), total: z.number() });
const numbers = Array.from({ length: 250 }, (_, index) => index + 1);

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("getEveryPage", () => {
  it("reads every page of the list, by the most items a page may have, in order", async () => {
    const fetchMock = vi.fn(async (input: URL | string) => {
      const { searchParams } = new URL(String(input));
      const page = Number(searchParams.get("page"));
      const perPage = Number(searchParams.get("perPage"));
      const start = (page - 1) * perPage;

      return Response.json({ items: numbers.slice(start, start + perPage), total: 250 });
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(
      getEveryPage("numbers", schema, (page) => page.items, { language: "en" }),
    ).resolves.toEqual(numbers);
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });
});
