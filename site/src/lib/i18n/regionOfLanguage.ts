/**
 * The region of a language tag of the browser, ISO 3166-1: its own, «PL» of `pl-PL`, else the
 * likeliest one, «PL» of `pl`, «US» of `en` (CLDR); null for a tag `Intl` cannot read.
 *
 * The head of the page finds the region the same way before the first paint, inline, for the unit
 * of size (BaseLayout).
 */
export function regionOfLanguage(tag: string): string | null {
  try {
    return new Intl.Locale(tag).maximize().region ?? null;
  } catch {
    return null;
  }
}
