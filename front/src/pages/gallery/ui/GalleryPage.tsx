import { Outlet } from "react-router";

import { routes } from "@/shared/config/routes";
import { TabNav } from "@/shared/ui/tab-nav";

import styles from "./GalleryPage.module.css";

const sections = [
  { label: "Основной текст", to: routes.galleryIntro },
  { label: "Все работы", to: routes.galleryWorks },
  { label: "Принты", to: routes.galleryPrints },
  { label: "Коллекции", to: routes.galleryCollections },
  { label: "Разделы", to: routes.gallerySections },
  { label: "Материалы", to: routes.galleryMaterials },
  { label: "Бумага", to: routes.galleryPapers },
  { label: "Цвета", to: routes.galleryColors },
  { label: "Палитры", to: routes.galleryPalettes },
] as const;

/**
 * The text above the works, the works, their prints, the collections, the sections, the materials,
 * the papers of the prints, the colors and the palettes are saved independently.
 */
export function GalleryPage() {
  return (
    <div className={styles.root}>
      <TabNav label="Разделы страницы «Галерея»" items={sections} />
      <Outlet />
    </div>
  );
}
