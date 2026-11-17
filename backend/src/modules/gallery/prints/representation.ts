import type { Print, StoredPrint, WorkPrint } from "#modules/gallery/prints/schema";
import { withInches } from "#modules/gallery/works/inches";
import { toPrice } from "#modules/gallery/works/prices";

/** What a print is returned by: the papers saved and the rates. */
export interface PrintKnownData {
  /** The ids of the papers a print may be on. */
  papers: ReadonlySet<string>;
  /** How many units of each currency in use one US dollar buys. */
  rates: Record<string, number>;
}

/**
 * The papers of the print as the API returns them, each size with its sides in inches too and its
 * price in every currency. A paper deleted since the print was saved is left out.
 */
export function toWorkPrint({ papers, published }: StoredPrint, known: PrintKnownData): WorkPrint {
  return {
    published,
    papers: papers
      .filter(({ paperId }) => known.papers.has(paperId))
      .map(({ paperId, sizes }) => ({
        paperId,
        sizes: sizes.map(({ id, price, quantity, size }) => ({
          id,
          ...withInches(size),
          quantity,
          price: toPrice(price, known.rates),
        })),
      })),
  };
}

/** The print of the work `workId` as the API returns it alone. */
export function toPrint(workId: string, print: StoredPrint, known: PrintKnownData): Print {
  return { workId, ...toWorkPrint(print, known) };
}
