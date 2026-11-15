import type { WorkSummary } from "@/lib/api/gallery";
import type { Language } from "@/lib/i18n/languages";
import { languageTag } from "@/lib/i18n/languageTag";
import { t } from "@/lib/i18n/translate";
import { withValues } from "@/lib/i18n/withValues";
import { formatMaterials } from "@/lib/text/formatMaterials";
import { formatSize } from "@/lib/text/formatSize";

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
  /** «80 × 60 см». */
  size: string;
  /** In the digits of the language, without the grouping of a number: «2024», not «2 024». */
  year: string;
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
  { format, materialIds, partCount, price, saleStatus, size, year }: WorkSummary,
  materialTitles: ReadonlyMap<string, string>,
  language: Language,
): WorkLabel {
  const tag = languageTag(language);
  const isOnSale = saleStatus === "available";
  const materials = materialIds.flatMap((id) => materialTitles.get(id) ?? []);
  const marks: WorkMark[] = [];

  if (isOnSale && price?.discountPercent) {
    marks.push({ kind: "sale", text: `−${price.discountPercent}%` });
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
    size: formatSize(size, "centimeter", tag),
    status:
      saleStatus === "sold" || saleStatus === "reserved" ? t(language, `work.${saleStatus}`) : null,
    year: new Intl.NumberFormat(tag, { useGrouping: false }).format(year),
  };
}
