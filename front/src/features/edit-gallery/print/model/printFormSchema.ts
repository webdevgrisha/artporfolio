import { z } from "zod";

import { refinePrintPapers } from "./printFormRefinements";
import { printPaperRowSchema } from "./printRows";

// Mirror the server rules in backend/src/modules/gallery/prints/schema.ts.
export const printFormSchema = z
  .object({
    /** The work the print is of; chosen when the print is created, and never changed. */
    workId: z.string().min(1, "Выберите работу"),
    /** Whether the site offers the print, whatever its work. */
    published: z.boolean(),
    /** The papers the print is made on, in the order the site offers them; one at least. */
    papers: z.array(printPaperRowSchema),
  })
  .superRefine(refinePrintPapers);

export type PrintFormValues = z.infer<typeof printFormSchema>;
