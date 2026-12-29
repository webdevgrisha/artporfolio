import { knownPapers } from "#modules/gallery/prints/papers";
import { toWorkPrint } from "#modules/gallery/prints/representation";
import type { StoredPrint } from "#modules/gallery/prints/schema";
import { withInches } from "#modules/gallery/works/inches";
import { toPrice } from "#modules/gallery/works/prices";
import type { KnownData } from "#modules/gallery/works/references";
import { saleStatusOf } from "#modules/gallery/works/sale";
import type { StoredWork, Work, WorkSummary } from "#modules/gallery/works/schema";
import { toPhoto } from "#shared/images/photo";
import { toListPhoto } from "#shared/images/photo-list";

/**
 * The stored work as the list of works returns it, with its print (`print`, null for none), download
 * URLs and ISO 8601 dates. A section, a material, a color or a palette deleted since the work was
 * saved is left out (`known`, the ids that exist), and so is a paper of its print; a print left on
 * no paper is none. A hidden print is the admin's to see, and nothing of it is for sale.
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
    published,
    sectionIds,
    size,
    slug,
    title,
    updatedAt,
    year,
  }: StoredWork,
  print: StoredPrint | null,
  known: KnownData,
): WorkSummary {
  const shownPrint = print && knownPapers(print, known.papers);
  const printOnSale = shownPrint?.published === true ? shownPrint : null;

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
    print: shownPrint && toWorkPrint(shownPrint, known),
    published,
    saleStatus: saleStatusOf({ edition, original, print: printOnSale }),
    sectionIds: sectionIds.filter((sectionId) => known.sections.has(sectionId)),
    ...withInches(size),
    slug,
    title,
    updatedAt: updatedAt.toDate().toISOString(),
    year,
  };
}

/** The stored work as the API returns it alone: its summary, its description and its process. */
export function toWork(
  id: string,
  work: StoredWork,
  print: StoredPrint | null,
  known: KnownData,
): Work {
  return {
    ...toWorkSummary(id, work, print, known),
    description: work.description,
    processDescription: work.processDescription,
    processPhotos: work.processPhotos.map(toListPhoto),
  };
}
