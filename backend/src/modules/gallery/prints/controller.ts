import type { RequestHandler } from "express";

import type { Print, PrintBody, PrintParams, PrintsResponse } from "#modules/gallery/prints/schema";
import {
  createPrint,
  deletePrint,
  getPrint,
  listPrints,
  replacePrint,
} from "#modules/gallery/prints/service";
import { ifMatchHeader, isCreateOnly } from "#shared/middleware/preconditions";

// The prints show the price of a print of a hidden work too, so no shared cache may keep them.
const privateCache = "private, no-cache";

export const readPrints: RequestHandler<object, PrintsResponse> = async (_request, response) => {
  const { data, etag } = await listPrints();

  response.status(200).set({ "Cache-Control": privateCache, ETag: etag }).json(data);
};

export const readPrint: RequestHandler<PrintParams, Print> = async (request, response) => {
  const { data, etag } = await getPrint(request.params.workId);

  response.status(200).set({ "Cache-Control": privateCache, ETag: etag }).json(data);
};

/** Creates the print with If-None-Match: *, or replaces the version named in If-Match. */
export const putPrint: RequestHandler<PrintParams, Print, PrintBody> = async (
  request,
  response,
) => {
  const { workId } = request.params;

  if (isCreateOnly(request)) {
    const { data, etag } = await createPrint(workId, request.body);

    response.status(201).set("ETag", etag).json(data);
    return;
  }

  const { data, etag } = await replacePrint(workId, request.body, ifMatchHeader(request));

  response.status(200).set("ETag", etag).json(data);
};

export const removePrint: RequestHandler<PrintParams> = async (request, response) => {
  await deletePrint(request.params.workId, ifMatchHeader(request));

  response.status(204).end();
};
