import { useSuspenseQuery } from "@tanstack/react-query";
import { useParams } from "react-router";

import { currencyRatesQuery } from "@/entities/currency";
import { galleryPapersQuery, galleryPrintQuery, galleryWorkQuery } from "@/entities/gallery";
import { EditPrintForm } from "@/features/edit-gallery";
import { AwaitPageData } from "@/shared/ui/page-data";

import styles from "./GalleryPage.module.css";
import { PrintFormSkeleton } from "./PrintFormSkeleton";

export function EditPrintPage() {
  const { workId = "" } = useParams();

  return (
    <div className={styles.root}>
      {/* Keyed: another print shows its skeleton, then a form of its own, whose values come from
          the print it opened with. */}
      <AwaitPageData key={workId} fallback={<PrintFormSkeleton />}>
        <EditPrint workId={workId} />
      </AwaitPageData>
    </div>
  );
}

interface EditPrintProps {
  workId: string;
}

function EditPrint({ workId }: EditPrintProps) {
  const { data: print } = useSuspenseQuery(galleryPrintQuery(workId));
  const { data: work } = useSuspenseQuery(galleryWorkQuery(workId));
  const { data: papers } = useSuspenseQuery(galleryPapersQuery);
  const { data: rates } = useSuspenseQuery(currencyRatesQuery);

  return (
    <EditPrintForm
      className={styles.form}
      print={print}
      work={work.data}
      papers={papers.data}
      rates={rates.data.rates}
    />
  );
}
