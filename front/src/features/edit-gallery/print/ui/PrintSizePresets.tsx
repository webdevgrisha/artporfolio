import { Button } from "@/shared/ui/button";

import { printSizePresets } from "../model/printSizePresets";
import styles from "./PrintSizePresets.module.css";

interface PrintSizePresetsProps {
  disabled: boolean;
  /** Adds a size of these sides. */
  onPick: (width: string, height: string) => void;
  /** «Добавить размер:», what a click adds to. */
  label: string;
}

/** A size added in one click instead of typing its sides; any other size is typed as before. */
export function PrintSizePresets({ disabled, label, onPick }: PrintSizePresetsProps) {
  return (
    <div className={styles.root}>
      <span className={styles.label}>{label}</span>
      {printSizePresets.map(({ height, label: presetLabel, width }) => (
        <Button
          key={presetLabel}
          className={styles.preset}
          variant="text"
          disabled={disabled}
          aria-label={`${label} ${presetLabel}, ${width} × ${height} см`}
          onClick={() => onPick(width, height)}
        >
          {presetLabel}
        </Button>
      ))}
    </div>
  );
}
