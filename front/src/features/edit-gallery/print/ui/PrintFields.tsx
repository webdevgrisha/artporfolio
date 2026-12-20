import type { ReactNode } from "react";

import type { CurrencyRates } from "@/entities/currency";
import { type GalleryPaper, maxPrintPapers, maxPrintSizes } from "@/entities/gallery";

import { WorkFieldGroup } from "../../work/ui/WorkFieldGroup";
import { PrintCurrencyTable } from "./PrintCurrencyTable";
import styles from "./PrintFields.module.css";
import { PrintPublishedField } from "./PrintPublishedField";
import { PrintSizesTable } from "./PrintSizesTable";

interface PrintFieldsProps {
  isSaving: boolean;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
  rates: CurrencyRates["rates"];
  /** The work the print is of: its choice for a new print, the work itself for a saved one. */
  work: ReactNode;
}

/**
 * The fields of a print form under their headings; they read the form from its context. The groups
 * take the whole width of the form, as its table of sizes needs it, so the lines between them do.
 * Whether the site offers the print stays in view above them, not in a group (docs/FORMS.md, rule
 * 9). The prices in currencies are a group of their own after the sizes, as they are only read, not
 * typed, folded in the frame of the price of a work, which names them.
 */
export function PrintFields({ isSaving, papers, rates, work }: PrintFieldsProps) {
  return (
    <div className={styles.root}>
      <PrintPublishedField isSaving={isSaving} />
      <WorkFieldGroup className={styles.wide} title="Работа">
        {work}
      </WorkFieldGroup>
      <WorkFieldGroup className={styles.wide} title="Бумага и размеры">
        <p className={styles.hint}>
          {`До ${String(maxPrintPapers)} бумаг из вкладки «Бумага», на каждой до ${String(maxPrintSizes)} размеров со своей ценой`}
        </p>
        <PrintSizesTable isSaving={isSaving} papers={papers} />
      </WorkFieldGroup>
      <WorkFieldGroup className={styles.wide} title="Цены в валютах" isTitleHidden>
        <PrintCurrencyTable papers={papers} rates={rates} />
      </WorkFieldGroup>
    </div>
  );
}
