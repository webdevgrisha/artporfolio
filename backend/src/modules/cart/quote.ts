import type { CartLine, Quote, QuoteBody, QuoteLine, UnitPrice } from "#modules/cart/schema";
import type { StoredPrint } from "#modules/gallery/prints/schema";
import { toPrice } from "#modules/gallery/works/prices";
import type { StoredPrice, StoredWork } from "#modules/gallery/works/schema";
import type { Photo } from "#shared/images/photo";

/**
 * A work as a line of the cart prices and shows it: what of it is sold, as stored, its print with
 * only the papers still offered, null for none, and its title and photo in the language of the page.
 */
export interface QuotedWork extends Pick<StoredWork, "original"> {
  print: StoredPrint | null;
  slug: string;
  title: string;
  photo: Photo;
}

/** One of `price` in `currency`, the same as the work page shows it. */
function unitPriceIn(
  price: StoredPrice,
  currency: Quote["currency"],
  rates: Record<string, number>,
): UnitPrice {
  const priced = toPrice(price, rates);
  const { amount, finalAmount } =
    currency === priced.currency ? priced : (priced.prices[currency] ?? priced);

  return { amount, discountPercent: price.discountPercent, finalAmount };
}

const nothing = { available: 0, price: null } as const;

/**
 * What of the offer of a work the line names can be bought now, and at what price of one: an
 * original for sale with a price, one; prints of the size on the paper, those left. A reserved or
 * sold original, one sold on request, which has no price to pay, prints of a size sold out and a
 * paper or a size not offered can be bought by none.
 */
function offerOf(
  { original, print }: QuotedWork,
  line: CartLine,
): { available: number; price: StoredPrice | null } {
  if (line.offer === "original") {
    return original?.status === "available" && original.price !== null
      ? { available: 1, price: original.price }
      : nothing;
  }

  const size = print?.papers
    .find(({ paperId }) => paperId === line.paperId)
    ?.sizes.find(({ id }) => id === line.sizeId);

  return size === undefined || size.quantity === 0
    ? nothing
    : { available: size.quantity, price: size.price };
}

/**
 * The line as priced now. `work` is the published work it names, or undefined for one the site
 * does not show. The quantity is cut to what is left, never raised.
 */
export function quoteLine(
  line: CartLine,
  work: QuotedWork | undefined,
  currency: Quote["currency"],
  rates: Record<string, number>,
): QuoteLine {
  const { available, price } = work ? offerOf(work, line) : nothing;
  const shown = work ? { photo: work.photo, slug: work.slug, title: work.title } : null;

  if (price === null) {
    return {
      ...line,
      available: 0,
      quantity: 0,
      status: "unavailable",
      total: 0,
      unitPrice: null,
      work: shown,
    };
  }

  const quantity = Math.min(line.quantity, available);
  const unitPrice = unitPriceIn(price, currency, rates);

  return {
    ...line,
    available,
    quantity,
    status: quantity < line.quantity ? "reduced" : "ok",
    total: unitPrice.finalAmount * quantity,
    unitPrice,
    work: shown,
  };
}

/** The cart priced now: `works` holds the published works it names, by id. */
export function quoteCart(
  { currency, lines }: QuoteBody,
  works: ReadonlyMap<string, QuotedWork>,
  rates: Record<string, number>,
): Quote {
  const quoted = lines.map((line) => quoteLine(line, works.get(line.workId), currency, rates));

  return { currency, lines: quoted, total: quoted.reduce((sum, line) => sum + line.total, 0) };
}
