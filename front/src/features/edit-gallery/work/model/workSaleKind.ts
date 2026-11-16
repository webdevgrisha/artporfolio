import type { GalleryWork } from "@/entities/gallery";

/**
 * How the work itself is sold: not at all, as one original, or as an edition, so many copies printed
 * once, each an original. A work never has both an original and an edition.
 */
export const workSaleKinds = ["notForSale", "original", "edition"] as const;

export type WorkSaleKind = (typeof workSaleKinds)[number];

/** What the admin reads for each choice. */
const workSaleKindLabels: Record<WorkSaleKind, string> = {
  notForSale: "Не продаётся",
  original: "Оригинал",
  edition: "Тираж",
};

/** The choices of how the work is sold, in the order of the field. */
export const workSaleKindOptions: readonly { label: string; value: WorkSaleKind }[] =
  workSaleKinds.map((value) => ({ label: workSaleKindLabels[value], value }));

/** How a saved work is sold. */
export function toWorkSaleKind({
  edition,
  original,
}: Pick<GalleryWork, "edition" | "original">): WorkSaleKind {
  if (edition !== null) {
    return "edition";
  }

  return original === null ? "notForSale" : "original";
}
