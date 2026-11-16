import type { Request, RequestHandler } from "express";

import { getEnv } from "#shared/config/env";
import { ForbiddenError } from "#shared/http/errors";

/**
 * Whether a request comes from a page of the admin rather than from another site, by what the
 * browser itself says of it (Fetch Metadata, as Go's http.CrossOriginProtection reads it):
 *
 * - `Sec-Fetch-Site: same-origin` is a page of this origin; `none` is the visitor's own action,
 *   such as an address typed in. Any other value is a page of another origin.
 * - A browser too old to send `Sec-Fetch-Site` still sends `Origin` with every change.
 * - A request with neither comes from no browser, such as the seed script, so there are no
 *   cookies of a visitor it could act with.
 *
 * An origin the API allows (CORS_ORIGINS) passes as well, so a page of the admin served from
 * another origin, such as the dev server, keeps working.
 */
function isSameOrigin(request: Request): boolean {
  const site = request.get("Sec-Fetch-Site");
  const origin = request.get("Origin");

  if (site === "same-origin" || site === "none") return true;
  if (origin !== undefined && getEnv().corsOrigins.has(origin)) return true;

  return site === undefined && origin === undefined;
}

/**
 * Refuses a change sent from another site with the admin's cookies (CSRF). The session cookie is
 * SameSite=Strict as well, but that keeps out other sites only, not other origins of the same
 * site, such as another subdomain; and CORS refuses foreign origins only as long as its list is
 * kept narrow. This check holds whatever either becomes.
 */
export const requireSameOrigin: RequestHandler = (request, _response, next) => {
  if (!isSameOrigin(request)) {
    throw new ForbiddenError("Cross-origin request");
  }

  next();
};
