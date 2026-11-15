import { Router } from "express";

import { identifyReader, requireAuth } from "#modules/auth/middleware";
import {
  putWork,
  readWork,
  readWorkBySlug,
  readWorks,
  readWorkUsage,
  removeWork,
} from "#modules/gallery/works/controller";
import { workListQuerySchema } from "#modules/gallery/works/list-query";
import {
  workBodySchema,
  workParamsSchema,
  workSlugParamsSchema,
} from "#modules/gallery/works/schema";
import { languageQuerySchema } from "#shared/i18n/language-query";
import { requireContentType } from "#shared/middleware/content-type";
import { requireIfMatch, requireIfMatchOrCreateOnly } from "#shared/middleware/preconditions";
import { validateBody, validateParams, validateQuery } from "#shared/middleware/validation";

export const galleryWorksRouter = Router();

// Works are public: the gallery shows the published ones to every visitor, with the texts in the
// language of its page (`?lang=`), and the admin sees the hidden ones too. A change applies only to the work the client read: it sends its ETag in
// If-Match. The client names a new work itself and creates it with PUT and If-None-Match: *, so
// repeating the request is safe.
// The list comes in pages, filtered and sorted as the query asks (list-query.ts); the Link header
// names the other pages.
galleryWorksRouter.get("/", validateQuery(workListQuerySchema), identifyReader, readWorks);
// How many works name each section, material, color and palette: what the admin needs to know
// before removing one. Before /:id, which takes only a UUID.
galleryWorksRouter.get("/usage", requireAuth, readWorkUsage);
// The page of a work on the site names it by its slug, not by its id.
galleryWorksRouter.get(
  "/by-slug/:slug",
  validateQuery(languageQuerySchema),
  identifyReader,
  validateParams(workSlugParamsSchema),
  readWorkBySlug,
);
galleryWorksRouter.get(
  "/:id",
  validateQuery(languageQuerySchema),
  identifyReader,
  validateParams(workParamsSchema),
  readWork,
);
galleryWorksRouter.put(
  "/:id",
  validateParams(workParamsSchema),
  requireContentType("application/json"),
  requireIfMatchOrCreateOnly,
  validateBody(workBodySchema),
  putWork,
);
galleryWorksRouter.delete("/:id", validateParams(workParamsSchema), requireIfMatch, removeWork);
