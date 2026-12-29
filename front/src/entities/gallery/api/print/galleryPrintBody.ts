import type { WorkPrice, WorkSize } from "../../model/galleryWork";

/** A print as the admin saves it: all its papers and sizes at once. */
export interface GalleryPrintBody {
  /** Whether the site offers it; it stays shown while its work is hidden. */
  published: boolean;
  /** Gallery papers, at least one, each once, in the order the site offers them. */
  papers: readonly {
    paperId: string;
    /** At least one, each size once on its paper. */
    sizes: readonly {
      /** A UUID the form picks for a new size; a size keeps it while it changes. */
      id: string;
      size: WorkSize;
      quantity: number;
      /** The server computes the amount after the discount. */
      price: Omit<WorkPrice, "finalAmount">;
    }[];
  }[];
}
