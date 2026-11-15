import { Router } from "express";

import { identifyReader } from "#modules/auth/middleware";
import {
  putCollection,
  readCollection,
  readCollections,
  removeCollection,
} from "#modules/gallery/collections/controller";
import { collectionBodySchema, collectionParamsSchema } from "#modules/gallery/collections/schema";
import { languageQuerySchema } from "#shared/i18n/language-query";
import { requireContentType } from "#shared/middleware/content-type";
import { requireIfMatch, requireIfMatchOrCreateOnly } from "#shared/middleware/preconditions";
import { validateBody, validateParams, validateQuery } from "#shared/middleware/validation";

export const galleryCollectionsRouter = Router();

// Collections are public: the gallery shows them to every visitor, with their published works and
// their texts in the language of its page (`?lang=`); the admin sees their hidden works too. A change applies only to the collection the client read: it
// sends its ETag in If-Match. The client names a new collection itself and creates it with PUT and
// If-None-Match: *, so repeating the request is safe.
galleryCollectionsRouter.get(
  "/",
  validateQuery(languageQuerySchema),
  identifyReader,
  readCollections,
);
galleryCollectionsRouter.get(
  "/:id",
  validateQuery(languageQuerySchema),
  identifyReader,
  validateParams(collectionParamsSchema),
  readCollection,
);
galleryCollectionsRouter.put(
  "/:id",
  validateParams(collectionParamsSchema),
  requireContentType("application/json"),
  requireIfMatchOrCreateOnly,
  validateBody(collectionBodySchema),
  putCollection,
);
galleryCollectionsRouter.delete(
  "/:id",
  validateParams(collectionParamsSchema),
  requireIfMatch,
  removeCollection,
);
