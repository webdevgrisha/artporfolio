import { HttpResponse, http as mswHttp } from "msw/http";

/** The id the uploads handler returns. */
export const uploadId = "upload-1";

/** Accepts every upload of a photo, which a save sends before it refers to the photo by id. */
export const uploadsHandler = mswHttp.post("/api/uploads", () =>
  HttpResponse.json({ id: uploadId }, { status: 201 }),
);

/** A response without content, such as that of a deletion, which sends the new ETag. */
export function noContent(headers?: HeadersInit) {
  return new HttpResponse(null, { headers, status: 204 });
}

/** An error response of the API, as RFC 9457 Problem Details. */
export function problem(status: number) {
  return HttpResponse.json(
    { status, title: "Error", type: "about:blank" },
    { headers: { "Content-Type": "application/problem+json" }, status },
  );
}
