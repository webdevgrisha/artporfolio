import type { DocumentSnapshot } from "firebase-admin/firestore";

import { type GalleryPapers, galleryPapersSchema } from "#modules/gallery/papers/schema";
import { documentResource } from "#shared/firebase/document-resource";
import { firestore } from "#shared/firebase/firestore";
import { textsById } from "#shared/i18n/translations";

/**
 * Every paper prints of the works are made on, in the order the site and the admin list them. Not
 * the materials: a material is what a work itself is made of, and the site filters works by it.
 */
export const galleryPapers = documentResource<GalleryPapers>({
  document: () => firestore().doc("site/galleryPapers"),
  empty: { papers: [] },
  schema: galleryPapersSchema,
  translated: {
    resource: "gallery-papers",
    texts: ({ papers }) => textsById(papers, ({ title }) => title),
    translate: ({ papers }, textIn) => ({
      papers: papers.map((item) => ({ ...item, title: textIn(item.id, item.title) })),
    }),
  },
});

/** The ids of every saved paper, which a print may be on. */
export function paperIdsIn(snapshot: DocumentSnapshot): Set<string> {
  return new Set(galleryPapers.read(snapshot).papers.map((paper) => paper.id));
}
