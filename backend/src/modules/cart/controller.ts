import type { RequestHandler } from "express";

import type { Quote, QuoteBody } from "#modules/cart/schema";
import { priceCart } from "#modules/cart/service";
import type { LanguageQuery } from "#shared/i18n/language-query";

export const createQuote: RequestHandler<object, Quote, QuoteBody, LanguageQuery> = async (
  request,
  response,
) => {
  const quote = await priceCart(request.body, request.query.lang);

  // Priced at the moment it is asked: a cache would keep a sold work for sale.
  response.status(200).set("Cache-Control", "no-store").json(quote);
};
