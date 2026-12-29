import type { GalleryPrint } from "@/entities/gallery";

import { toPriceText } from "../../work/model/priceText";
import { formatSide } from "../../work/model/workSize";
import type { PrintFormValues } from "./printFormSchema";
import { emptyPrintPaperRow } from "./printRows";

/**
 * The values of a new print: of the work given or none chosen, shown on the site, as a new work,
 * one paper to choose.
 */
export function emptyPrintFormValues(workId = ""): PrintFormValues {
  return { workId, published: true, papers: [emptyPrintPaperRow()] };
}

/**
 * The values of a print as stored on the server; one paper to choose for a print left on none, its
 * papers deleted since.
 */
export function toPrintFormValues({ papers, published, workId }: GalleryPrint): PrintFormValues {
  if (papers.length === 0) {
    return { workId, published, papers: [emptyPrintPaperRow()] };
  }

  return {
    workId,
    published,
    papers: papers.map(({ paperId, sizes }) => ({
      paperId,
      sizes: sizes.map(({ id, price, quantity, size }) => {
        const { amount, discount } = toPriceText(price);

        return {
          id,
          width: formatSide(size.width),
          height: formatSide(size.height),
          quantity: String(quantity),
          price: amount,
          discount,
        };
      }),
    })),
  };
}
