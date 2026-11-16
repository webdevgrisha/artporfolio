import type { GalleryWork, WorkPrice, WorkSize } from "@/entities/gallery";
import { toPhotoFormValues } from "@/shared/lib/photoForm";
import { toPhotoListRows } from "@/shared/lib/photoListForm";

import { toIdSet } from "../../model/idSet";
import type { WorkFormValues } from "./workFormSchema";
import { parseSide } from "./workSide";
import { formatSide } from "./workSize";

/** The values of a new work: every field empty. */
export const emptyWorkFormValues: WorkFormValues = {
  description: "",
  height: "",
  month: "",
  title: "",
  width: "",
  year: "",
  country: "",
  city: "",
  ...toPhotoFormValues(null),
  photos: [],
  processDescription: "",
  sectionIds: [],
  materialIds: [],
  colorIds: [],
  paletteIds: [],
  // A new work is made to be shown.
  published: true,
  collectionId: "",
  format: "single",
  partCount: "",
  originalStatus: "available",
  originalPrice: "",
  originalDiscount: "",
  hasPrint: false,
  printQuantity: "",
  printPrice: "",
  printDiscount: "",
};

/** A price as the form holds it: the amount and the discount as typed, empty for none. */
function toPriceText(price: WorkPrice | null): { amount: string; discount: string } {
  return {
    amount: price === null ? "" : String(price.amount),
    discount: price?.discountPercent == null ? "" : String(price.discountPercent),
  };
}

/** The values of a work as stored on the server. */
export function toWorkFormValues({
  city,
  collectionId,
  colorIds,
  country,
  description,
  format,
  materialIds,
  month,
  paletteIds,
  partCount,
  original,
  photo,
  print,
  processDescription,
  processPhotos,
  published,
  sectionIds,
  size,
  title,
  year,
}: GalleryWork): WorkFormValues {
  const originalPrice = toPriceText(original?.price ?? null);
  const printPrice = toPriceText(print?.price ?? null);

  return {
    description,
    height: formatSide(size.height),
    month: String(month),
    title,
    width: formatSide(size.width),
    year: String(year),
    country: country ?? "",
    city,
    ...toPhotoFormValues(photo),
    photos: toPhotoListRows(processPhotos),
    processDescription,
    sectionIds: toIdSet(sectionIds),
    materialIds,
    colorIds: toIdSet(colorIds),
    paletteIds: toIdSet(paletteIds),
    published,
    collectionId: collectionId ?? "",
    format,
    partCount: partCount === null ? "" : String(partCount),
    originalStatus: original?.status ?? "notForSale",
    originalPrice: originalPrice.amount,
    originalDiscount: originalPrice.discount,
    hasPrint: print !== null,
    printQuantity: print === null ? "" : String(print.quantity),
    printPrice: printPrice.amount,
    printDiscount: printPrice.discount,
  };
}

/** The count of works of a set the form holds, once it has been checked; null for another format. */
export function toPartCount({ format, partCount }: WorkFormValues): number | null {
  return format === "set" ? Number(partCount.trim()) : null;
}

/** The size the form holds, once it has been checked. */
export function toWorkSize({ height, width }: WorkFormValues): WorkSize {
  return { height: parseSide(height), width: parseSide(width) };
}
