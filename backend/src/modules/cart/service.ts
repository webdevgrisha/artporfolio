import { type QuotedWork, quoteCart } from "#modules/cart/quote";
import type { Quote, QuoteBody } from "#modules/cart/schema";
import { currencyRates } from "#modules/currencies/resource";
import { galleryPapers, paperIdsIn } from "#modules/gallery/papers/resource";
import { printDocument, printIn } from "#modules/gallery/prints/document";
import { knownPapers } from "#modules/gallery/prints/papers";
import type { StoredPrint } from "#modules/gallery/prints/schema";
import { readWork, workDocument } from "#modules/gallery/works/document";
import { workTranslations } from "#modules/gallery/works/translations";
import { firestore } from "#shared/firebase/firestore";
import { UnprocessableContentError } from "#shared/http/errors";
import { type Language, sourceLanguage } from "#shared/i18n/languages";
import { readEachTranslations, textsIn } from "#shared/i18n/translated-text";
import { toPhoto } from "#shared/images/photo";

/**
 * The print with only the papers still saved, or null for a work without one: a hidden print is as
 * if there were none.
 */
function printOf(print: StoredPrint | null, papers: ReadonlySet<string>): StoredPrint | null {
  return print?.published === true ? knownPapers(print, papers) : null;
}

/**
 * The cart priced now in its currency, with the titles of its works in `language`. Every work is
 * read afresh, so a price, a sale or a work taken off the site shows at once. A currency without a
 * rate is rejected with 422: the site offers only those with one, and the rates changed since.
 */
export async function priceCart(
  body: QuoteBody,
  language: Language = sourceLanguage,
): Promise<Quote> {
  const ids = [...new Set(body.lines.map(({ workId }) => workId))];
  const [snapshots, printSnapshots, ratesSnapshot, papersSnapshot] = await Promise.all([
    ids.length === 0 ? [] : firestore().getAll(...ids.map(workDocument)),
    ids.length === 0 ? [] : firestore().getAll(...ids.map(printDocument)),
    currencyRates.document().get(),
    galleryPapers.document().get(),
  ]);
  const papers = paperIdsIn(papersSnapshot);
  const prints = new Map(printSnapshots.map((snapshot) => [snapshot.id, printIn(snapshot)]));
  const { rates } = currencyRates.read(ratesSnapshot);

  if (body.currency !== "USD" && rates[body.currency] === undefined) {
    throw new UnprocessableContentError(`There is no rate for ${body.currency}`);
  }

  // A work the site does not show is as if there were none.
  const published = snapshots
    .filter((snapshot) => snapshot.exists)
    .map((snapshot) => ({ id: snapshot.id, stored: readWork(snapshot) }))
    .filter(({ stored }) => stored.published);
  const translations = await readEachTranslations(
    published.map(({ id }) => workTranslations(id)),
    language,
  );
  const works = new Map<string, QuotedWork>(
    published.map(({ id, stored }, index) => {
      const textIn = textsIn(translations[index] ?? {}, language);

      return [
        id,
        {
          original: stored.original,
          photo: { ...toPhoto(stored.photo), alt: textIn("alt", stored.photo.alt) },
          print: printOf(prints.get(id) ?? null, papers),
          slug: stored.slug,
          title: textIn("title", stored.title),
        },
      ];
    }),
  );

  return quoteCart(body, works, rates);
}
