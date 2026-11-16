import type { Quote } from "@/lib/api/cart";
import type { Language } from "@/lib/i18n/languages";
import { languageTag } from "@/lib/i18n/languageTag";
import { t } from "@/lib/i18n/translate";
import { withValues } from "@/lib/i18n/withValues";
import { localizedPath } from "@/lib/site/localizedPath";
import { formatPrice } from "@/lib/text/formatPrice";

/**
 * The letter to the artist that orders what the cart holds, as a `mailto:` address: until the site
 * takes payments, an order is a letter. It lists each line that can be bought, by its title, what
 * of the work, how many and the price, with the address of the page of each, and the total. Lines
 * that cannot be bought now are left out, as they are out of the total.
 */
export function cartLetter(
  quote: Quote,
  { email, language, siteUrl }: { email: string; language: Language; siteUrl: string },
): string {
  const tag = languageTag(language);
  const price = (amount: number) => formatPrice(amount, quote.currency, tag);

  const items = quote.lines.flatMap(({ offer, quantity, unitPrice, work }) => {
    if (work === null || unitPrice === null) return [];

    const kind = t(language, offer === "original" ? "work.original" : "work.print");
    const page = new URL(localizedPath(language, `/gallery/${work.slug}`), siteUrl).href;

    return [`— ${work.title} (${kind}), ${quantity} × ${price(unitPrice.finalAmount)}\n${page}`];
  });

  const body = [
    t(language, "cart.letterIntro"),
    "",
    items.join("\n\n"),
    "",
    withValues(t(language, "cart.totalIs"), { total: price(quote.total) }),
  ].join("\n");

  const query = new URLSearchParams({ subject: t(language, "cart.letterSubject"), body })
    .toString()
    // A mail program reads «+» as itself, not as a space.
    .replaceAll("+", "%20");

  return `mailto:${email}?${query}`;
}
