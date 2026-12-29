import type { SitePageId } from "@/entities/site-page";

export interface HeroField {
  /** The name of the page in the admin. */
  label: string;
  page: SitePageId;
}

/**
 * The heroes in display order, one per page: the home page, then the pages in the order of the menu
 * of the site, so a hero is found where its page is (docs/FORMS.md, rule 6).
 */
export const heroFields: readonly HeroField[] = [
  { label: "Главная", page: "home" },
  { label: "Галерея", page: "gallery" },
  { label: "Выставки", page: "exhibitions" },
  { label: "Проекты", page: "projects" },
  { label: "О сайте", page: "about" },
  { label: "Контакты", page: "contacts" },
];
