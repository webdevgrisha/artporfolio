import { type RequestHandler, Router } from "express";
import type { ZodType } from "zod";

import type { DocumentResource } from "#shared/firebase/document-resource";
import { type LanguageQuery, languageQuerySchema } from "#shared/i18n/language-query";
import { requireContentType } from "#shared/middleware/content-type";
import { ifMatchHeader, requireIfMatch } from "#shared/middleware/preconditions";
import { validateBody, validateQuery } from "#shared/middleware/validation";

/**
 * The routes of a resource: reading it is public, as the site shows it to every visitor, with the
 * texts of a translated one in the language of its page (`?lang=`). A change replaces all of it,
 * and only what the client read: it sends the ETag in If-Match.
 */
export function documentResourceRouter<TData extends object>(
  resource: DocumentResource<TData>,
  bodySchema: ZodType<TData>,
): Router {
  const read: RequestHandler<object, TData, unknown, Partial<LanguageQuery>> = async (
    request,
    response,
  ) => {
    const { data, etag } = await resource.get(request.query.lang);

    response.status(200).set("ETag", etag).json(data);
  };

  const replace: RequestHandler<object, TData, TData> = async (request, response) => {
    const { data, etag } = await resource.replace(request.body, ifMatchHeader(request));

    response.status(200).set("ETag", etag).json(data);
  };

  const router = Router();

  if (resource.isTranslated) {
    router.get("/", validateQuery(languageQuerySchema), read);
  } else {
    router.get("/", read);
  }
  router.put(
    "/",
    requireContentType("application/json"),
    requireIfMatch,
    validateBody(bodySchema),
    replace,
  );

  return router;
}
