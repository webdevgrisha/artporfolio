/** The session cookie of the signed-in admin; tests mock verifySession to accept it. */
export const adminSessionCookie = "__session=firebase-session";

/** The headers of a request from a page of the admin with the admin signed in. */
export function adminHeaders(): Record<string, string> {
  return { Cookie: adminSessionCookie, "Sec-Fetch-Site": "same-origin" };
}

/** The headers of a request that another site sends with the admin's cookie (CSRF). */
export function crossSiteHeaders(): Record<string, string> {
  return { Cookie: adminSessionCookie, "Sec-Fetch-Site": "cross-site" };
}
