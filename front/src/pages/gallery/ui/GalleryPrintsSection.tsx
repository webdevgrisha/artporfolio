import { useSuspenseQuery } from "@tanstack/react-query";

import { galleryPapersQuery, galleryPrintsQuery, galleryWorksQuery } from "@/entities/gallery";
import { PrintsList } from "@/features/edit-gallery";
import { AwaitPageData } from "@/shared/ui/page-data";
import { TableSkeleton } from "@/shared/ui/skeleton";

export function GalleryPrintsSection() {
  return (
    <AwaitPageData fallback={<TableSkeleton rows={4} />}>
      <GalleryPrints />
    </AwaitPageData>
  );
}

function GalleryPrints() {
  const { data: prints } = useSuspenseQuery(galleryPrintsQuery);
  const { data: works } = useSuspenseQuery(galleryWorksQuery);
  const { data: papers } = useSuspenseQuery(galleryPapersQuery);

  return <PrintsList prints={prints} works={works} papers={papers.data} />;
}
