import type { SizeUnit } from "@/lib/text/formatSize";

/**
 * How the language of the page writes a unit of size after a number, by the data of `Intl` (CLDR):
 * «cm» and «in» in English, «см» and «дюйм.» in Russian.
 */
export function unitSymbol(unit: SizeUnit, languageTag: string): string {
  const parts = new Intl.NumberFormat(languageTag, { style: "unit", unit }).formatToParts(2);

  return parts.find(({ type }) => type === "unit")?.value ?? unit;
}
