import React from "react";
import { Link } from "react-router";

import type { GalleryWork } from "@/entities/gallery";
import { galleryNewPrintPath, galleryPrintPath } from "@/shared/config/routes";
import { pluralForm } from "@/shared/lib/pluralForm";
import { FieldHint } from "@/shared/ui/field";

import styles from "./WorkPrintLink.module.css";

interface WorkPrintLinkProps {
  /** The work as saved, with its print as it was when the form opened. */
  work: GalleryWork;
}

/**
 * The print of the work, sold apart from it and edited in the tab «Принты»: what it is made in,
 * leading to its form, or the way to make one with this work already chosen. So the work that is
 * «Не продаётся» still shows that its prints are.
 */
export function WorkPrintLink({ work }: WorkPrintLinkProps) {
  const hintId = React.useId();
  const { print } = work;

  return (
    <div className={styles.root}>
      <p className={styles.label}>Принт</p>
      {print ? (
        <p className={styles.value}>
          <Link className={styles.link} to={galleryPrintPath(work.id)} aria-describedby={hintId}>
            {printSummary(print)}
          </Link>
          {print.published ? null : (
            <span className={styles.muted}> · скрыт, на сайте его нет</span>
          )}
        </p>
      ) : (
        <p className={styles.value}>
          <Link className={styles.link} to={galleryNewPrintPath(work.id)} aria-describedby={hintId}>
            Создать принт
          </Link>
        </p>
      )}
      <FieldHint id={hintId}>Продаётся отдельно от работы, со своими размерами и ценами</FieldHint>
    </div>
  );
}

/** «2 бумаги, 5 размеров»: how many papers the print is on, and sizes on all of them. */
function printSummary({ papers }: NonNullable<GalleryWork["print"]>): string {
  const sizes = papers.reduce((count, paper) => count + paper.sizes.length, 0);

  return `${papers.length} ${pluralForm(papers.length, "бумага", "бумаги", "бумаг")}, ${sizes} ${pluralForm(sizes, "размер", "размера", "размеров")}`;
}
