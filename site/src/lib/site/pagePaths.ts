/**
 * The pages of the site by their path under a language, such as `/contact` for `/pl/contact`. The
 * sitemap lists each in every language; a new page adds its path here. The page of each work,
 * `/gallery/:slug`, comes from the API, not from this list.
 */
export const pagePaths = ["/", "/about", "/contact", "/gallery", "/projects"] as const;

export type PagePath = (typeof pagePaths)[number];
