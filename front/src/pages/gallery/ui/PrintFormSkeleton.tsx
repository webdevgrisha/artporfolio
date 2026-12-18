import { FieldSkeleton, FormSkeleton } from "@/shared/ui/skeleton";

import styles from "./GalleryPage.module.css";

/**
 * The print form while it loads, in the order of its fields: the status; the work; the paper, the sides with how
 * many are left, the price with its discount and the price after it.
 */
export function PrintFormSkeleton() {
  return (
    <FormSkeleton className={styles.form} isNarrow>
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
    </FormSkeleton>
  );
}
