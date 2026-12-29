import clsx from "clsx";

import { heroFields } from "../model/heroFields";
import styles from "./EditPageHeroes.module.css";
import { PageHeroCard } from "./PageHeroCard";

interface EditPageHeroesProps {
  className?: string;
}

/**
 * The hero of every page, each saved on its own as soon as it is picked: said once above them, as
 * every other form waits for «Сохранить».
 */
export function EditPageHeroes({ className }: EditPageHeroesProps) {
  return (
    <div className={clsx(styles.root, className)}>
      <p className={styles.note}>Фото сохраняется сразу после выбора.</p>
      <div className={styles.cards}>
        {heroFields.map((field) => (
          <PageHeroCard key={field.page} field={field} />
        ))}
      </div>
    </div>
  );
}
