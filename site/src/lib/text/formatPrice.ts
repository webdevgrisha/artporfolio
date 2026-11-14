/**
 * An amount of money in whole units, as the language of the page writes it: `$1,500` in English,
 * `1 500 $US` in French. Prices of works are whole, so no cents are shown.
 */
export function formatPrice(amount: number, currency: string, languageTag: string): string {
  return new Intl.NumberFormat(languageTag, {
    currency,
    maximumFractionDigits: 0,
    minimumFractionDigits: 0,
    style: "currency",
  }).format(amount);
}
