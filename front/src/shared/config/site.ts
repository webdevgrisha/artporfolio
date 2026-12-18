/**
 * Where the public site is served. In production it shares the origin of the admin (one Firebase
 * Hosting site); in development it runs on its own port, as `astro dev` serves it.
 */
const siteOrigin = import.meta.env.DEV ? "http://localhost:4321" : window.location.origin;

/** The page of a work on the site, in Russian, the language the admin writes in. */
export function siteWorkUrl(slug: string): string {
  return `${siteOrigin}/ru/gallery/${encodeURIComponent(slug)}`;
}
