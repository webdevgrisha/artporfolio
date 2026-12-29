import type { GalleryWorkSummary } from "@/entities/gallery";
import { PhoneDetails } from "@/shared/ui/data-table";

import { formatPrice } from "../model/formatPrice";
import { workPrice } from "../model/workPrice";
import { WorkSaleStatusCell } from "./WorkSaleStatusCell";
import styles from "./WorksList.module.css";

interface WorkTitleCellProps {
  work: GalleryWorkSummary;
}

/**
 * The title of a work; on a phone, the status and the price under it, which the columns show on a
 * wider screen; a hidden work says so under them, muted, as the discount is under the price.
 */
export function WorkTitleCell({ work }: WorkTitleCellProps) {
  const price = workPrice(work);

  return (
    <>
      {work.title}
      <PhoneDetails>
        <WorkSaleStatusCell saleStatus={work.saleStatus} />
        {price === null ? null : ` · ${formatPrice(price.finalAmount, price.currency)}`}
      </PhoneDetails>
      {work.published ? null : <div className={styles.muted}>скрыта</div>}
    </>
  );
}
