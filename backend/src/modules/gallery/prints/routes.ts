import { Router } from "express";

import { requireAuth } from "#modules/auth/middleware";
import { putPrint, readPrint, readPrints, removePrint } from "#modules/gallery/prints/controller";
import { printBodySchema, printParamsSchema } from "#modules/gallery/prints/schema";
import { requireContentType } from "#shared/middleware/content-type";
import { requireIfMatch, requireIfMatchOrCreateOnly } from "#shared/middleware/preconditions";
import { validateBody, validateParams } from "#shared/middleware/validation";

export const galleryPrintsRouter = Router();

// The print of a work, the papers and sizes it is sold in, is the admin's to edit: the site reads
// it in the work (/gallery/works), which shows it only while the work is published. A work has one
// print at most, so the print is named by the id of the work. A change applies only to the print
// the client read: it sends its ETag in If-Match; a new print is created with PUT and
// If-None-Match: *, so repeating the request is safe.
galleryPrintsRouter.get("/", requireAuth, readPrints);
galleryPrintsRouter.get("/:workId", requireAuth, validateParams(printParamsSchema), readPrint);
galleryPrintsRouter.put(
  "/:workId",
  validateParams(printParamsSchema),
  requireContentType("application/json"),
  requireIfMatchOrCreateOnly,
  validateBody(printBodySchema),
  putPrint,
);
galleryPrintsRouter.delete(
  "/:workId",
  validateParams(printParamsSchema),
  requireIfMatch,
  removePrint,
);
