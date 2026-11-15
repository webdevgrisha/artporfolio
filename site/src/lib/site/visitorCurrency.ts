import countryToCurrency from "country-to-currency";

import { regionOfLanguage } from "@/lib/i18n/regionOfLanguage";
import { storedCurrency } from "@/lib/site/storedCurrency";

/**
 * The currency of the prices for this visitor: the one they picked (CurrencySwitch), else the one
 * of the region of their language, PLN for `pl-PL`. A currency the site has no rate for falls back
 * to the one the prices are set in, where the prices and the switch read it.
 */
export function visitorCurrency(): string | null {
  return storedCurrency() ?? currencyOfLanguage(navigator.languages[0] ?? navigator.language);
}

/** The currency of the region of a language tag, «EUR» of `de-DE`; null for an unknown region. */
export function currencyOfLanguage(tag: string): string | null {
  const region = regionOfLanguage(tag);

  return region !== null && region in countryToCurrency
    ? countryToCurrency[region as keyof typeof countryToCurrency]
    : null;
}
