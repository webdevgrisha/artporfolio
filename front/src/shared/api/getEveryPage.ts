import type { ZodType, z } from "zod";

import { http } from "./http";

/** The most items the API gives on one page. */
const perPage = 100;

/**
 * Every item of a list the API gives in pages, such as `/gallery/works`, in its order: the first
 * page tells how many there are, and the other pages are read together.
 */
export async function getEveryPage<TSchema extends ZodType<{ total: number }>, Item>({
  items,
  path,
  schema,
}: {
  items: (page: z.output<TSchema>) => readonly Item[];
  path: string;
  schema: TSchema;
}): Promise<Item[]> {
  const pagePath = (page: number) =>
    `${path}?${new URLSearchParams({ page: String(page), perPage: String(perPage) })}`;
  const first = await http.get({ path: pagePath(1), schema });
  const pageCount = Math.ceil(first.total / perPage);
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      http.get({ path: pagePath(index + 2), schema }),
    ),
  );

  return [first, ...rest].flatMap(items);
}
