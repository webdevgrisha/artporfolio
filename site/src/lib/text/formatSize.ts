/** A unit of the size of a work, as `Intl` names it. */
export type SizeUnit = "centimeter" | "inch";

/**
 * The size of a work as the language of the page writes it, width first, the unit once at the end:
 * `80 × 60 cm`, `31.5 × 23.62 in`. The unit takes the place the language gives it, after the
 * number or before it.
 */
export function formatSize(
  { width, height }: { width: number; height: number },
  unit: SizeUnit,
  languageTag: string,
): string {
  const number = new Intl.NumberFormat(languageTag, { maximumFractionDigits: 2 });
  const withUnit = new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: 2,
    style: "unit",
    unit,
  });
  const parts = withUnit.formatToParts(height);
  const isNumber = (type: string) =>
    type === "integer" || type === "group" || type === "decimal" || type === "fraction";
  const first = parts.findIndex(({ type }) => isNumber(type));
  const last = parts.findLastIndex(({ type }) => isNumber(type));
  const text = (from: number, to?: number) =>
    parts
      .slice(from, to)
      .map(({ value }) => value)
      .join("");

  // Width and height joined in place of the number of the height, so the unit stays where the
  // language puts it.
  return `${text(0, first)}${number.format(width)} × ${number.format(height)}${text(last + 1)}`;
}
