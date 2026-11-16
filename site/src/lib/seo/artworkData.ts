import type { Work } from "@/lib/api/gallery";
import { buyableOffers } from "@/lib/gallery/workOffers";
import { artistName } from "@/lib/site/artistName";

/** What the page of a work says of it beyond what the visitor reads. */
interface ArtworkContext {
  /** What the work is about, cut short, as the description of the page. */
  description: string | undefined;
  /** The BCP 47 tag of the language of the page. */
  languageTag: string;
  /** What the work is made of, «Холст, масло», or null when unknown. */
  medium: string | null;
  /** Where it was made, «Варшава, Польша», or null when unknown. */
  place: string | null;
  /** The address of the page. */
  url: string;
}

/** A side of the work as schema.org measures it: centimetres, by their UN/CEFACT code. */
function centimetres(value: number) {
  return { "@type": "QuantitativeValue", unitCode: "CMT", value };
}

/**
 * The work as search engines read it, schema.org in JSON-LD: a VisualArtwork, with its artist,
 * date, place, medium and size. A work on sale is a Product too, with its offers, the original and
 * a print, each at its price after the discount, in stock, so a search can show its photo with its
 * price. What cannot be bought has no price here either, as the API gives none.
 */
export function artworkData(work: Work, context: ArtworkContext): Record<string, unknown> {
  const { description, languageTag, medium, place, url } = context;
  const image = work.photo.sources.webp.reduce((widest, next) =>
    next.width > widest.width ? next : widest,
  );
  const offers = buyableOffers(work);
  const onSale = offers.length > 0;

  return {
    "@context": "https://schema.org",
    "@type": onSale ? ["VisualArtwork", "Product"] : "VisualArtwork",
    name: work.title,
    url,
    image: image.url,
    inLanguage: languageTag,
    ...(description && { description }),
    creator: { "@type": "Person", name: artistName },
    dateCreated: `${String(work.year)}-${String(work.month).padStart(2, "0")}`,
    ...(medium && { artMedium: medium }),
    ...(place && { locationCreated: { "@type": "Place", name: place } }),
    width: centimetres(work.size.width),
    height: centimetres(work.size.height),
    ...(onSale && {
      offers: offers.map(({ price }) => ({
        "@type": "Offer",
        availability: "https://schema.org/InStock",
        price: price.finalAmount,
        priceCurrency: price.currency,
        url,
      })),
    }),
  };
}

/**
 * `data` as the text of a `<script type="application/ld+json">`: a `<` in a title, such as in
 * «</script>», is escaped, so no text of the artist can end the script early.
 */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
