export const routes = {
  about: "/admin/about",
  aboutPhoto: "/admin/about/photo",
  aboutProcess: "/admin/about/process",
  aboutText: "/admin/about/text",
  contactLinks: "/admin/contacts/links",
  contactSlideshow: "/admin/contacts/photos",
  contacts: "/admin/contacts",
  currencies: "/admin/currencies",
  gallery: "/admin/gallery",
  galleryCollectionNew: "/admin/gallery/collections/new",
  galleryCollections: "/admin/gallery/collections",
  galleryColors: "/admin/gallery/colors",
  galleryIntro: "/admin/gallery/intro",
  galleryMaterials: "/admin/gallery/materials",
  galleryPalettes: "/admin/gallery/palettes",
  galleryPapers: "/admin/gallery/papers",
  galleryPrintNew: "/admin/gallery/prints/new",
  galleryPrints: "/admin/gallery/prints",
  gallerySectionNew: "/admin/gallery/sections/new",
  gallerySections: "/admin/gallery/sections",
  galleryWorkNew: "/admin/gallery/works/new",
  galleryWorks: "/admin/gallery/works",
  login: "/admin/login",
  logout: "/admin/logout",
  projectNew: "/admin/projects/new",
  projects: "/admin/projects",
  projectsAll: "/admin/projects/all",
  projectsIntro: "/admin/projects/intro",
  projectsOrder: "/admin/projects/order",
  sitePages: "/admin/pages",
} as const;

export const adminHomePath = routes.gallery;

/** The edit page of one collection of the gallery. */
export function galleryCollectionPath(id: string): string {
  return `${routes.galleryCollections}/${encodeURIComponent(id)}`;
}

/** The edit page of the print of one work, named by the work. */
export function galleryPrintPath(workId: string): string {
  return `${routes.galleryPrints}/${encodeURIComponent(workId)}`;
}

/** The search parameter of the new print page that names the work chosen in it. */
export const printWorkParam = "work";

/** The new print page with a work already chosen, opened from the form of that work. */
export function galleryNewPrintPath(workId: string): string {
  return `${routes.galleryPrintNew}?${new URLSearchParams({ [printWorkParam]: workId })}`;
}

/** The edit page of one section of the gallery. */
export function gallerySectionPath(id: string): string {
  return `${routes.gallerySections}/${encodeURIComponent(id)}`;
}

/** The edit page of one work of the gallery. */
export function galleryWorkPath(id: string): string {
  return `${routes.galleryWorks}/${encodeURIComponent(id)}`;
}

/** The edit page of one project. */
export function projectPath(id: string): string {
  return `${routes.projects}/${encodeURIComponent(id)}`;
}

/** The search parameter of the login page: the admin page to come back to after signing in. */
export const redirectToParam = "redirectTo";

/** The login page, which brings the user back to `redirectTo` after signing in. */
export function loginPath(redirectTo: string): string {
  return `${routes.login}?${new URLSearchParams({ [redirectToParam]: redirectTo }).toString()}`;
}

/**
 * The path to go to after signing in or a failed logout: a page of the admin, or the admin home.
 * The value comes from a URL or a form, so it never leads to another site.
 */
export function toAdminPath(value: FormDataEntryValue | null): string {
  return typeof value === "string" && value.startsWith("/admin/") ? value : adminHomePath;
}

/** Id of the admin layout route. Its loader provides the signed-in user. */
export const adminRouteId = "admin";

/**
 * Admin navigation in display order, the most used pages first; the titles are also used as page
 * headings.
 */
export const adminNavigation = [
  { title: "Галерея", to: routes.gallery },
  { title: "Проекты", to: routes.projects },
  { title: "О сайте", to: routes.about },
  { title: "Контакты", to: routes.contacts },
  { title: "Страницы", to: routes.sitePages },
  { title: "Валюты", to: routes.currencies },
] as const;
