import { papersList } from "@/features/edit-gallery";

import { TitleListSection } from "./TitleListSection";

export function GalleryPapersSection() {
  return <TitleListSection list={papersList} />;
}
