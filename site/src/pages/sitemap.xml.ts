import { SITE_URL } from "astro:env/server";
import type { APIRoute } from "astro";

import { worksSchema } from "@/lib/api/gallery";
import { getEveryPage } from "@/lib/api/getEveryPage";
import { defaultLanguage } from "@/lib/i18n/languages";
import { buildSitemap } from "@/lib/seo/sitemap";
import { pagePaths } from "@/lib/site/pagePaths";

/**
 * The fixed pages and the page of every published work. A slug is the same in every language, so
 * the works are read once, in the default one. Without the API the sitemap fails rather than
 * leave the works out: a crawler tries again later and keeps the last good one meanwhile.
 */
export const GET: APIRoute = async () => {
  const works = await getEveryPage("gallery/works", worksSchema, (page) => page.works, {
    language: defaultLanguage,
  });
  const workPaths = works.map(({ slug }) => `/gallery/${slug}`);

  return new Response(buildSitemap([...pagePaths, ...workPaths], SITE_URL), {
    headers: {
      "Cache-Control": "public, max-age=3600",
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
};
