import { useSuspenseQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router";

import { currencyRatesQuery } from "@/entities/currency";
import { galleryPapersQuery, galleryPrintsQuery, galleryWorksQuery } from "@/entities/gallery";
import { CreatePrintForm, worksWithoutPrint } from "@/features/edit-gallery";
import { printWorkParam } from "@/shared/config/routes";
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
  const [searchParams] = useSearchParams();
  const choices = worksWithoutPrint(works, prints);
  // The work the form of a work sends here, chosen only if it can still have a new print.
  const workId = searchParams.get(printWorkParam);
  const chosen = choices.some((work) => work.id === workId) ? workId : null;

  return (
    <CreatePrintForm
      className={styles.form}
      papers={papers.data}
      rates={rates.data.rates}
      workId={chosen ?? undefined}
      works={choices}
    />
  );
}
