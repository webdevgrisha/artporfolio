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
 */
export function PrintFields({ isSaving, papers, rates, work }: PrintFieldsProps) {
  return (
    <div className={styles.root}>
      <WorkFieldGroup className={styles.wide} title="Работа">
        {work}
      </WorkFieldGroup>
      <WorkFieldGroup className={styles.wide} title="Бумага и размеры">
        <p className={styles.hint}>
          {`До ${String(maxPrintPapers)} бумаг из вкладки «Бумага», на каждой до ${String(maxPrintSizes)} размеров со своей ценой`}
        </p>
        <PrintSizesTable isSaving={isSaving} papers={papers} />
        <PrintCurrencyTable papers={papers} rates={rates} />
      </WorkFieldGroup>
      <WorkFieldGroup className={styles.wide} title="Где показывать">
        <PrintPublishedField isSaving={isSaving} />
      </WorkFieldGroup>
    </div>
  );
}
