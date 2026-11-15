import type { z } from "zod";

import type { Language } from "@/lib/i18n/languages";

import { getJson } from "./getJson";

/** The most items the API gives on one page. */
const perPage = 100;

/**
 * Every item of a list the API gives in pages, such as `gallery/works`, in its order: the first
 * page tells how many there are, and the other pages are read together.
 */
export async function getEveryPage<Schema extends z.ZodType<{ total: number }>, Item>(
  path: string,
  schema: Schema,
  items: (page: z.output<Schema>) => readonly Item[],
  { language }: { language: Language },
): Promise<Item[]> {
  const pageQuery = (page: number) =>
    new URLSearchParams({ page: String(page), perPage: String(perPage) });
  const first = await getJson(path, schema, { language, query: pageQuery(1) });
  const pageCount = Math.ceil(first.total / perPage);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      getJson(path, schema, { language, query: pageQuery(index + 2) }),
    ),
  );

  return [first, ...rest].flatMap(items);
}
