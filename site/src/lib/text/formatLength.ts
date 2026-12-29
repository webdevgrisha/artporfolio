import type { SizeUnit } from "./formatSize";

/** Centimetres in an inch. */
const centimetresPerInch = 2.54;

/**
 * A length given in centimetres, such as the height of a person, written in `unit` as the language
 * of the page writes it, rounded to a whole number: `170 cm`, `67 in`.
 */
export function formatLength(centimetres: number, unit: SizeUnit, languageTag: string): string {
  const value = unit === "inch" ? centimetres / centimetresPerInch : centimetres;

  return new Intl.NumberFormat(languageTag, {
    maximumFractionDigits: 0,
    style: "unit",
    unit,
  }).format(value);
}
