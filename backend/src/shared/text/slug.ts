import slugify from "@sindresorhus/slugify";

/** Long enough for the words that tell one item apart, short enough for a link. */
const maxSlugLength = 60;

/**
 * The slug of a new item, such as a project or a work, its name in a link to it on the site:
 * `/en/projects#strekoza`, `/en/gallery/strekoza`. Its title in Latin letters, the same in every
 * language. Made once, when the item is created, so renaming it never breaks a link to it. A title
 * with no letters or digits to make one of, such as one of emoji, gets `fallback`. A slug another
 * item has gets a number, the first free from 2.
 */
export function newSlug(title: string, taken: ReadonlySet<string>, fallback: string): string {
  const base = slugify(title).slice(0, maxSlugLength).replace(/-+$/u, "") || fallback;
  let slug = base;

  for (let number = 2; taken.has(slug); number += 1) {
    slug = `${base}-${number}`;
  }

  return slug;
}
