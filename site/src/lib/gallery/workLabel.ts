import type { WorkSummary } from "@/lib/api/gallery";
import { buyableOffers } from "@/lib/gallery/workOffers";
import type { Language } from "@/lib/i18n/languages";
import { languageTag } from "@/lib/i18n/languageTag";
import { t } from "@/lib/i18n/translate";
import { withValues } from "@/lib/i18n/withValues";
import { formatMaterials } from "@/lib/text/formatMaterials";
import { formatSize, type SizeUnit } from "@/lib/text/formatSize";

/** A mark of what is offered: its discount, or how many works it is. */
export interface WorkMark {
  kind: "sale" | "format";
  text: string;
}

/**
 * What the label beside a work in a museum says of it, in the language of the page, as its card in
 * the gallery and its own page show it.
 */
export interface WorkLabel {
  /** What the work is made of, «Холст, масло», or null when the list knows none of its materials. */
  medium: string | null;
  /**
   * In each unit, «80 × 60 см» and «31½ × 23⅝ дюйм.», of which the page shows the one of the
   * visitor (UnitText).
   */
  size: Record<SizeUnit, string>;
  /** In the digits of the language, without the grouping of a number: «2024», not «2 024». */
  year: string;
  /**
   * Where the work was made, «Варшава, Польша», its country named in the language of the page; the
   * city alone or the country alone when only one is known, null for neither.
   */
  place: string | null;
  /**
   * Whether the work is sold or reserved, or null for neither: it can no longer be bought, the
   * first thing to know of it.
   */
  status: string | null;
  /** Of a work on sale its discount, then of any work how many works it is. */
  marks: WorkMark[];
  /** Whether the work can be bought: only then are its price and its discount shown. */
  isOnSale: boolean;
}

/** The label of `work`; `materialTitles` names each material of the gallery by its id. */
export function workLabel(
  {
    city,
    country,
    format,
    materialIds,
    original,
    partCount,
    print,
    saleStatus,
    size,
    sizeInches,
    year,
  }: WorkSummary,
  materialTitles: ReadonlyMap<string, string>,
  language: Language,
): WorkLabel {
  const tag = languageTag(language);
  const isOnSale = saleStatus === "available";
  const materials = materialIds.flatMap((id) => materialTitles.get(id) ?? []);
  const marks: WorkMark[] = [];
  const countryName =
    country === null
      ? null
      : (new Intl.DisplayNames([tag], { type: "region" }).of(country) ?? null);
  const placeParts = [city, countryName].filter((part): part is string => Boolean(part));

  // The discount of the price the card shows: the original's, else a print's.
  const [shown] = buyableOffers({ original, print });

  if (shown?.price.discountPercent) {
    marks.push({ kind: "sale", text: `−${shown.price.discountPercent}%` });
  }

  if (format === "diptych" || format === "triptych") {
    marks.push({ kind: "format", text: t(language, `work.${format}`) });
  }

  if (format === "set") {
    marks.push({
      kind: "format",
      text: withValues(t(language, "work.set"), { count: partCount ?? 0 }),
    });
  }

  return {
    isOnSale,
    marks,
    medium: materials.length > 0 ? formatMaterials(materials, tag) : null,
    place: placeParts.length > 0 ? placeParts.join(", ") : null,
    size: {
      centimeter: formatSize(size, "centimeter", tag),
      inch: formatSize(sizeInches, "inch", tag),
    },
    status:
      saleStatus === "sold" || saleStatus === "reserved" ? t(language, `work.${saleStatus}`) : null,
    year: new Intl.NumberFormat(tag, { useGrouping: false }).format(year),
  };
}
