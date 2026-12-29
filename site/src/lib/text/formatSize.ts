/** A unit of the size of a work, as `Intl` names it. */
export type SizeUnit = "centimeter" | "inch";

/**
 * The eighths of an inch as one character each, as a gallery writes a size in inches: `19⅝`, not
 * `19.63`. A side is measured to the nearest eighth there, never in decimals.
 */
const eighths = ["", "⅛", "¼", "⅜", "½", "⅝", "¾", "⅞"];

/**
 * The size of a work as the language of the page writes it, width first, the unit once at the end:
 * `80 × 60 cm`, `31½ × 23⅝ in`. Centimetres keep up to two decimals, inches are rounded to the
 * nearest eighth. The unit takes the place the language gives it, after the number or before it.
 */
export function formatSize(
  { width, height }: { width: number; height: number },
  unit: SizeUnit,
  languageTag: string,
): string {
  const number = new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: 2,
  });
  const side = (value: number): string => {
    if (unit === "centimeter") return number.format(value);

    const inEighths = Math.round(value * 8);
    const whole = Math.floor(inEighths / 8);
    const fraction = eighths[inEighths % 8] ?? "";

    return whole === 0 && fraction !== "" ? fraction : `${number.format(whole)}${fraction}`;
  };
  // The height as shown, so the unit agrees with the number before it where a language says so.
  const shownHeight = unit === "inch" ? Math.round(height * 8) / 8 : height;
  const withUnit = new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: 3,
    style: "unit",
    unit,
  });
  const parts = withUnit.formatToParts(shownHeight);
  const isNumber = (type: string) =>
    type === "integer" || type === "group" || type === "decimal" || type === "fraction";
  const first = parts.findIndex(({ type }) => isNumber(type));
  const last = parts.findLastIndex(({ type }) => isNumber(type));
  const text = (from: number, to?: number) =>
    parts
      .slice(from, to)
      .map(({ value }) => value)
      .join("");

  // Width and height joined in place of the number, so the unit stays where the language puts it.
  return `${text(0, first)}${side(width)} × ${side(height)}${text(last + 1)}`;
}
