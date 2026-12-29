import { Router } from "express";

import {
  putSection,
  readSection,
  readSections,
  removeSection,
} from "#modules/gallery/sections/controller";
import { sectionBodySchema, sectionParamsSchema } from "#modules/gallery/sections/schema";
import { languageQuerySchema } from "#shared/i18n/language-query";
import { requireContentType } from "#shared/middleware/content-type";
import { requireIfMatch, requireIfMatchOrCreateOnly } from "#shared/middleware/preconditions";
import { validateBody, validateParams, validateQuery } from "#shared/middleware/validation";

export const gallerySectionsRouter = Router();

// Sections are public: the site lists them in the gallery, with the titles in the language of its
// page (`?lang=`). A change applies only to the section
// the client read: it sends its ETag in If-Match. The client names a new section itself and
// creates it with PUT and If-None-Match: *, so repeating the request is safe.
gallerySectionsRouter.get("/", validateQuery(languageQuerySchema), readSections);
gallerySectionsRouter.get("/:id", validateParams(sectionParamsSchema), readSection);
gallerySectionsRouter.put(
  "/:id",
  validateParams(sectionParamsSchema),
  requireContentType("application/json"),
  requireIfMatchOrCreateOnly,
  validateBody(sectionBodySchema),
  putSection,
);
gallerySectionsRouter.delete(
  "/:id",
  validateParams(sectionParamsSchema),
  requireIfMatch,
  removeSection,
);
