import { type FacetKey, facetKeys, type Selection } from "@/lib/gallery/galleryQuery";

/**
 * How many works each value would show if the visitor chose it too, by filter and then by value: a
 * value the published works have, or one chosen; none for a value no work has.
 */
export type FacetCounts = Record<FacetKey, Map<string, number>>;

/** A value a filter can have, as the page names it, in the order the page lists them. */
export interface FacetValue {
  value: string;
  label: string;
  /** 1 for a subsection under its section. */
  depth?: 0 | 1;
  /** The color of a swatch beside the label, as `#rrggbb`. */
  swatch?: string;
}

/** A value of a filter as the panel shows it. */
export interface FacetOption extends FacetValue {
  /** How many works it would show, with what is chosen in the other filters. */
  count: number;
  checked: boolean;
}

/** A filter of the panel with its values. */
export interface Facet {
  key: FacetKey;
  options: FacetOption[];
}

/**
 * The filters of the panel, each with the values a published work has: a value no work has, such
 * as a material not used yet, is left out unless it is chosen, and a filter left without values
 * with it. A value that would show nothing with the other filters stays, with 0, so the list does
 * not jump as the visitor chooses.
 */
export function facetOptions(
  values: Record<FacetKey, readonly FacetValue[]>,
  counts: FacetCounts,
  selection: Selection,
): Facet[] {
  return facetKeys.flatMap((key) => {
    const options = values[key].flatMap((value) => {
      const checked = selection[key].includes(value.value);
      const count = counts[key].get(value.value);

      if (!checked && count === undefined) {
        return [];
      }

      return [{ ...value, checked, count: count ?? 0 }];
    });

    return options.length > 0 ? [{ key, options }] : [];
  });
}
