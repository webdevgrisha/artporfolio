import type { ReactNode } from "react";

import type { CurrencyRates } from "@/entities/currency";
import { type GalleryPaper, maxPrintPapers, maxPrintSizes } from "@/entities/gallery";

import { WorkFieldGroup } from "../../work/ui/WorkFieldGroup";
import styles from "./PrintFields.module.css";
import { PrintPapersFields } from "./PrintPapersFields";
import { PrintPublishedField } from "./PrintPublishedField";

interface PrintFieldsProps {
  isSaving: boolean;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
  rates: CurrencyRates["rates"];
  /** The work the print is of: its choice for a new print, the work itself for a saved one. */
  work: ReactNode;
}

/** The fields of a print form under their headings; they read the form from its context. */
export function PrintFields({ isSaving, papers, rates, work }: PrintFieldsProps) {
  return (
    <div className={styles.root}>
      <WorkFieldGroup title="Работа">{work}</WorkFieldGroup>
      <WorkFieldGroup title="Бумага и размеры">
        <p className={styles.hint}>
          {`До ${String(maxPrintPapers)} бумаг из вкладки «Бумага», на каждой до ${String(maxPrintSizes)} размеров со своей ценой`}
        </p>
        <PrintPapersFields isSaving={isSaving} papers={papers} rates={rates} />
      </WorkFieldGroup>
      <WorkFieldGroup title="Где показывать">
        <PrintPublishedField isSaving={isSaving} />
      </WorkFieldGroup>
    </div>
  );
}
