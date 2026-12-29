import { FieldSkeleton, FormSkeleton, MediaSkeleton } from "@/shared/ui/skeleton";

import styles from "./GalleryPage.module.css";

/**
 * The work form while it loads, in the order of its fields: the status; the photo, the title and the
 * description; the date, the materials, the format, the size and the place; the sale status, the
 * price with its discount and the price after it; the sections and the collection; the colors and
 * the palettes; the process photos.
 */
export function WorkFormSkeleton() {
  return (
    <FormSkeleton className={styles.form} isNarrow>
      <FieldSkeleton />
      <MediaSkeleton />
      <FieldSkeleton />
      <FieldSkeleton rows={8} />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton rows={4} />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton rows={4} />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton rows={6} />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <FieldSkeleton />
      <MediaSkeleton />
    </FormSkeleton>
  );
}
