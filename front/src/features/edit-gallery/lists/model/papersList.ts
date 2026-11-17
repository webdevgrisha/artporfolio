import { galleryPapersQuery, maxPapers, replaceGalleryPapers } from "@/entities/gallery";
import { translationResources } from "@/entities/translation";

import { getSavePapersErrorMessage } from "../lib/saveErrorMessages";
import type { TitleListConfig } from "./titleList";

export const papersList: TitleListConfig = {
  getSaveErrorMessage: getSavePapersErrorMessage,
  max: maxPapers,
  query: galleryPapersQuery,
  replace: ({ etag, items }) => replaceGalleryPapers({ etag, papers: items }),
  texts: {
    add: "Добавить бумагу",
    duplicate: "Такая бумага уже есть",
    empty: "Бумаги пока нет",
    full: `Бумаг уже ${String(maxPapers)}, больше добавить нельзя`,
    heading: "Бумага",
    newItem: "Новая бумага",
    placeholder: "Например: Хлопковая бумага",
    rowField: (title) => `Название бумаги ${title}`,
    rowFallback: "бумагу",
    others: "бумаг",
    tooMany: `Не больше ${String(maxPapers)} бумаг`,
  },
  toastId: "gallery-papers-save",
  translationResource: translationResources.galleryPapers,
  usages: (usage) => usage.papers,
};
