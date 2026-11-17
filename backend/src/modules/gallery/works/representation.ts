import { knownPapers } from "#modules/gallery/works/papers";
import { toPrice } from "#modules/gallery/works/prices";
import type { KnownData } from "#modules/gallery/works/references";
import { saleStatusOf } from "#modules/gallery/works/sale";
import type { StoredWork, Work, WorkPrint, WorkSummary } from "#modules/gallery/works/schema";
import { toPhoto } from "#shared/images/photo";
import { toListPhoto } from "#shared/images/photo-list";

const centimetresPerInch = 2.54;

/**
 * A side in inches, rounded to hundredths. A side measured in inches with two decimals and saved in
 * centimetres comes back as measured: 16 inches are stored as 40.64 cm and read as 16 again.
 */
function toInches(centimetres: number): number {
  return Math.round((centimetres / centimetresPerInch) * 100) / 100;
}

/** A size in centimetres with the same size in inches. */
function withInches(size: StoredWork["size"]): Pick<WorkPrint, "size" | "sizeInches"> {
  return { size, sizeInches: { width: toInches(size.width), height: toInches(size.height) } };
}

/**
 * The stored work as the list of works returns it, with download URLs and ISO 8601 dates. A
 * section, a material, a color or a palette deleted since the work was saved is left out (`known`,
 * the ids that exist), and so is a paper of its prints.
 */
export function toWorkSummary(
  id: string,
  {
    city,
    collectionId,
    colorIds,
    country,
    createdAt,
    edition,
    format,
    materialIds,
    month,
    original,
    paletteIds,
    photo,
    print,
    published,
    sectionIds,
    size,
    slug,
    title,
    updatedAt,
    year,
  }: StoredWork,
  known: KnownData,
): WorkSummary {
  const shownPrint = print && knownPapers(print, known.materials);

  return {
    city,
    collectionId,
    colorIds: colorIds.filter((colorId) => known.colors.has(colorId)),
    country,
    createdAt: createdAt.toDate().toISOString(),
    edition: edition && {
      copies: edition.copies,
      quantity: edition.quantity,
      price: toPrice(edition.price, known.rates),
    },
    format,
    id,
    materialIds: materialIds.filter((materialId) => known.materials.has(materialId)),
    month,
    original: original && {
      status: original.status,
      price: original.price && toPrice(original.price, known.rates),
    },
    paletteIds: paletteIds.filter((paletteId) => known.palettes.has(paletteId)),
    photo: toPhoto(photo),
    print: shownPrint && {
      ...withInches(shownPrint.size),
      papers: shownPrint.papers.map((paper) => ({
        materialId: paper.materialId,
        quantity: paper.quantity,
        price: toPrice(paper.price, known.rates),
      })),
    },
    published,
    saleStatus: saleStatusOf({ edition, original, print: shownPrint }),
    sectionIds: sectionIds.filter((sectionId) => known.sections.has(sectionId)),
    ...withInches(size),
    slug,
    title,
    updatedAt: updatedAt.toDate().toISOString(),
    year,
  };
}

/** The stored work as the API returns it alone: its summary, its description and its process. */
export function toWork(id: string, work: StoredWork, known: KnownData): Work {
  return {
    ...toWorkSummary(id, work, known),
    description: work.description,
    processDescription: work.processDescription,
    processPhotos: work.processPhotos.map(toListPhoto),
  };
}
