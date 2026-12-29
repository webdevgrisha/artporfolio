import type { GalleryPrintBody } from "@/entities/gallery";

import { toWorkPrice } from "../../work/model/workPriceInput";
import { parseSide } from "../../work/model/workSide";
import type { PrintFormValues } from "./printFormSchema";
import { bySizeArea } from "./printSizeOrder";

/**
 * The print the form holds, once it has been checked, as the server takes it: the sizes of each
 * paper from the smallest, as the site offers them, so their order is never set by hand.
 */
export function toPrintBody({ papers, published }: PrintFormValues): GalleryPrintBody {
  return {
    published,
    papers: papers.map(({ paperId, sizes }) => ({
      paperId,
      sizes: sizes
        .flatMap(({ discount, height, id, price, quantity, width }) => {
          const priced = toWorkPrice({ discountPercent: discount, price });

          // A size always has a price once checked (refinePrintPapers).
          return priced === null
            ? []
            : [
                {
                  id,
                  size: { width: parseSide(width), height: parseSide(height) },
                  quantity: Number(quantity.trim()),
                  price: priced,
                },
              ];
        })
        .sort(bySizeArea),
    })),
  };
}
