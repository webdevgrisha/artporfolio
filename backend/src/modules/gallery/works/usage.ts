import type { ItemUsage } from "#modules/gallery/works/schema";

/** Each id as a group of its own, for a list whose items cover nothing but themselves. */
export function ownGroups(ids: ReadonlySet<string>): Map<string, Set<string>> {
  return new Map([...ids].map((id) => [id, new Set([id])]));
}

/**
 * How the works use each item of a gallery list, by its id, where a work names items of the list
 * in several fields, each of which must name one at least, as the materials a work is made of and
 * the papers of its prints. `groups` gives the ids each item covers, itself among them (a section
 * covers its subsections too); every id of the list has a group. A work counts for an item when any
 * of its fields names an id the item covers, and for `onlyCount` when one of them names nothing
 * else of the list, so removing the item would leave that field with none. An id that is not in
 * the list, deleted since the work was saved, is not counted.
 */
export function usageByItemInFields(
  worksFields: readonly (readonly (readonly string[])[])[],
  groups: ReadonlyMap<string, ReadonlySet<string>>,
): Record<string, ItemUsage> {
  const listed = worksFields.map((fields) =>
    fields.map((ids) => ids.filter((id) => groups.has(id))),
  );
  const usages: Record<string, ItemUsage> = {};

  for (const [itemId, covered] of groups) {
    const usage: ItemUsage = { count: 0, onlyCount: 0 };
    const names = (ids: readonly string[]) => ids.some((id) => covered.has(id));

    for (const fields of listed) {
      if (!fields.some(names)) continue;

      usage.count += 1;
      if (fields.some((ids) => names(ids) && ids.every((id) => covered.has(id)))) {
        usage.onlyCount += 1;
      }
    }

    usages[itemId] = usage;
  }

  return usages;
}

/** How the works use each item of a gallery list, by its id, where a work names them in one field. */
export function usageByItem(
  worksIds: readonly (readonly string[])[],
  groups: ReadonlyMap<string, ReadonlySet<string>>,
): Record<string, ItemUsage> {
  return usageByItemInFields(
    worksIds.map((ids) => [ids]),
    groups,
  );
}
