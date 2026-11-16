import { Router } from "express";

import { createQuote } from "#modules/cart/controller";
import { quoteBodySchema } from "#modules/cart/schema";
import { languageQuerySchema } from "#shared/i18n/language-query";
import { requireContentType } from "#shared/middleware/content-type";
import { validateBody, validateQuery } from "#shared/middleware/validation";

export const cartRouter = Router();

// The cart lives in the browser of the visitor: the site sends its lines and gets them priced now,
// with what changed in them, in its currency and with the titles in the language of its page
// (`?lang=`). POST, as the cart is a body, not an address; it changes nothing. A visitor has no
// session, so the router is mounted before protectChanges; requiring JSON keeps out the
// cross-site forms, which cannot send it.
cartRouter.post(
  "/quote",
  validateQuery(languageQuerySchema),
  requireContentType("application/json"),
  validateBody(quoteBodySchema),
  createQuote,
);
