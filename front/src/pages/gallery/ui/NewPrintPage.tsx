import { useSuspenseQuery } from "@tanstack/react-query";

import { currencyRatesQuery } from "@/entities/currency";
import { galleryPapersQuery, galleryPrintsQuery, galleryWorksQuery } from "@/entities/gallery";
import { CreatePrintForm, worksWithoutPrint } from "@/features/edit-gallery";
import { AwaitPageData } from "@/shared/ui/page-data";

import styles from "./GalleryPage.module.css";
import { PrintFormSkeleton } from "./PrintFormSkeleton";

export function NewPrintPage() {
  return (
    <div className={styles.root}>
      <AwaitPageData fallback={<PrintFormSkeleton />}>
        <NewPrint />
      </AwaitPageData>
    </div>
  );
}

function NewPrint() {
  const { data: works } = useSuspenseQuery(galleryWorksQuery);
  const { data: prints } = useSuspenseQuery(galleryPrintsQuery);
  const { data: papers } = useSuspenseQuery(galleryPapersQuery);
  const { data: rates } = useSuspenseQuery(currencyRatesQuery);

  return (
    <CreatePrintForm
      className={styles.form}
      papers={papers.data}
      rates={rates.data.rates}
      works={worksWithoutPrint(works, prints)}
    />
  );
}
