import { Link } from "react-router";

import { formatWorkDate, type GalleryWorkSummary } from "@/entities/gallery";
import { galleryWorkPath } from "@/shared/config/routes";
import { PhotoThumbnail } from "@/shared/ui/media-preview";

import styles from "./PrintFields.module.css";

interface PrintWorkSummaryProps {
  /** The work the print is of, which never changes. */
  work: GalleryWorkSummary;
}

/** The work a saved print is of: its photo, its title, which opens the work, and its date. */
export function PrintWorkSummary({ work }: PrintWorkSummaryProps) {
  return (
    <div className={styles.work}>
      <PhotoThumbnail image={work.photo} />
      <div className={styles.workText}>
        <Link className={styles.workLink} to={galleryWorkPath(work.id)}>
          {work.title}
        </Link>
        <span className={styles.workDate}>{formatWorkDate(work)}</span>
      </div>
    </div>
  );
}
