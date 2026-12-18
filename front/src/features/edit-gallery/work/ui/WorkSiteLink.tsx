import type { GalleryWork } from "@/entities/gallery";
import { siteWorkUrl } from "@/shared/config/site";
import { ExternalLinkIcon } from "@/shared/ui/icon";
import { VisuallyHidden } from "@/shared/ui/visually-hidden";

import styles from "./WorkSiteLink.module.css";

interface WorkSiteLinkProps {
  /** The work as saved: a page on the site has only what was saved. */
  work: GalleryWork;
}

/** The page of the work on the site, to read it there after saving; a hidden work has none. */
export function WorkSiteLink({ work }: WorkSiteLinkProps) {
  if (!work.published) {
    return <p className={styles.root}>Работа скрыта, на сайте её нет</p>;
  }

  return (
    <a className={styles.root} href={siteWorkUrl(work.slug)} target="_blank" rel="noreferrer">
      Открыть на сайте
      <ExternalLinkIcon className={styles.icon} />
      <VisuallyHidden>(откроется в новой вкладке)</VisuallyHidden>
    </a>
  );
}
