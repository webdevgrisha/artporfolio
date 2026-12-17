import clsx from "clsx";
import React from "react";
import { useFormContext, useFormState, useWatch } from "react-hook-form";

import { type GalleryPaper, maxPrintPapers, maxPrintSizes } from "@/entities/gallery";
import { useFocusAfterUpdate } from "@/shared/lib/useFocusAfterUpdate";
import { Button } from "@/shared/ui/button";
import { CopyIcon, TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Select } from "@/shared/ui/select";

import { toTitleOptions } from "../../work/model/workReferences";
import type { PrintFormValues } from "../model/printFormSchema";
import { emptyPrintPaperRow, type PrintPaperRow } from "../model/printRows";
import {
  hasSize,
  sizeOf,
  withoutSize,
  withPaperCopied,
  withSizeMoved,
  withSizeOnPaper,
} from "../model/printSizeMoves";
import { PrintCellInput } from "./PrintCellInput";
import { PrintFinalPrice } from "./PrintFinalPrice";
import { PrintSizePresets } from "./PrintSizePresets";
import styles from "./PrintSizesTable.module.css";

interface PrintSizesTableProps {
  isSaving: boolean;
  /** The papers to choose from, those of the tab «Бумага». */
  papers: readonly GalleryPaper[];
}

/**
 * Every size the print is sold in on a line of one table, its paper first, as the table of prints
 * reads. Choosing another paper on a line moves the size to it: the form keeps the sizes of a paper
 * together, as the server stores them, and the paper reads plainly on its lines after the first.
 * The first line of a paper copies its sizes to a new paper; a paper of its own is added below.
 * The columns read in three groups: what is sold, how many are left, and what it costs.
 * On a phone each line is a card of its fields with their labels.
 */
export function PrintSizesTable({ isSaving, papers: galleryPapers }: PrintSizesTableProps) {
  const { control, getFieldState, setValue } = useFormContext<PrintFormValues>();
  const formState = useFormState({ control });
  const papers = useWatch({ control, name: "papers" });
  const body = React.useRef<HTMLTableSectionElement>(null);
  const addButton = React.useRef<HTMLButtonElement>(null);
  const focusAfterUpdate = useFocusAfterUpdate();
  const options = toTitleOptions(galleryPapers);
  const lineCount = papers.reduce((count, paper) => count + paper.sizes.length, 0);
  const lastPaper = papers.at(-1);
  const isLastPaperFull = (lastPaper?.sizes.length ?? 0) >= maxPrintSizes;
  // A paper not chosen yet is one of the papers too, so all of them may be taken.
  const canAddPaper = papers.length < Math.min(maxPrintPapers, galleryPapers.length);

  const change = (next: PrintPaperRow[]) =>
    setValue("papers", next, { shouldDirty: true, shouldValidate: formState.isSubmitted });

  // The paper of a line keeps its focus where the line has gone, among the sizes of that paper.
  const focusPaperOf = (sizeId: string) =>
    focusAfterUpdate(() =>
      body.current
        ?.querySelector<HTMLElement>(`[data-size-id="${sizeId}"] [role="combobox"]`)
        ?.focus(),
    );

  // A new paper, its paper to choose, is focused at once.
  const focusLastPaper = () =>
    focusAfterUpdate(() =>
      [
        ...(body.current?.querySelectorAll<HTMLElement>('[data-paper-start] [role="combobox"]') ??
          []),
      ]
        .at(-1)
        ?.focus(),
    );

  // A new line is on the paper of the last line, as a paper is usually sold in a few sizes.
  const add = (width = "", height = "") =>
    change(withSizeOnPaper(papers, lastPaper?.paperId ?? "", sizeOf(width, height)));

  return (
    <div className={styles.root}>
      {/* A narrow screen scrolls the table, its actions kept in view at its end. */}
      <div className={styles.scroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.paperColumn} />
            <col span={5} />
            <col className={styles.finalColumn} />
            <col className={styles.actionColumn} />
          </colgroup>
          <thead>
            <tr>
              <th scope="col">Бумага</th>
              <th scope="colgroup" colSpan={2}>
                Размер, см
              </th>
              <th scope="col" className={styles.groupStart}>
                Осталось
              </th>
              <th scope="col" className={styles.groupStart}>
                Цена, $
              </th>
              <th scope="col">Скидка, %</th>
              <th scope="col">Итого</th>
              <th scope="col" className={styles.actionCell}>
                <span className={styles.hidden}>Действия</span>
              </th>
            </tr>
          </thead>
          <tbody ref={body}>
            {papers.map((paper, paperIndex) =>
              paper.sizes.map((size, sizeIndex) => {
                const name = `papers.${paperIndex}.sizes.${sizeIndex}` as const;
                const sizes = `papers.${paperIndex}.sizes` as const;
                const paperState = getFieldState(`papers.${paperIndex}.paperId`, formState);
                const isFirstOfPaper = sizeIndex === 0;

                return (
                  <tr
                    key={size.id}
                    data-size-id={size.id}
                    data-paper-start={isFirstOfPaper || undefined}
                    className={clsx(isFirstOfPaper && styles.paperStart)}
                  >
                    <td>
                      <Select
                        className={clsx(styles.field, !isFirstOfPaper && styles.samePaper)}
                        label="Бумага"
                        placeholder="Выберите"
                        options={options}
                        disabled={isSaving}
                        // A paper not chosen is named once, on its first line.
                        error={isFirstOfPaper ? paperState.error?.message : undefined}
                        isModified={paperState.isDirty}
                        value={paper.paperId}
                        onChange={(paperId) => {
                          change(withSizeMoved(papers, paperIndex, sizeIndex, paperId));
                          focusPaperOf(size.id);
                        }}
                      />
                    </td>
                    <td className={styles.widthCell}>
                      <PrintCellInput
                        label="Ширина, см"
                        name={`${name}.width`}
                        inputMode="decimal"
                        placeholder="21"
                        disabled={isSaving}
                        deps={[sizes]}
                      />
                    </td>
                    <td>
                      <PrintCellInput
                        label="Высота, см"
                        name={`${name}.height`}
                        inputMode="decimal"
                        placeholder="29,7"
                        disabled={isSaving}
                        deps={[sizes]}
                      />
                    </td>
                    <td className={styles.groupStart}>
                      <PrintCellInput
                        // A size none are left of shows its 0 in red, as the table of prints.
                        className={clsx(size.quantity.trim() === "0" && styles.soldOut)}
                        label="Осталось"
                        name={`${name}.quantity`}
                        inputMode="numeric"
                        placeholder="20"
                        disabled={isSaving}
                      />
                    </td>
                    <td className={styles.groupStart}>
                      <PrintCellInput
                        label="Цена, $"
                        name={`${name}.price`}
                        inputMode="numeric"
                        placeholder="60"
                        disabled={isSaving}
                        deps={[`${name}.discount`]}
                      />
                    </td>
                    <td>
                      <PrintCellInput
                        label="Скидка, %"
                        name={`${name}.discount`}
                        inputMode="numeric"
                        placeholder="—"
                        disabled={isSaving}
                      />
                    </td>
                    <td className={styles.finalCell}>
                      <PrintFinalPrice paperIndex={paperIndex} sizeIndex={sizeIndex} />
                    </td>
                    <td className={styles.actionCell}>
                      {isFirstOfPaper && (
                        <IconAction
                          label="Скопировать размеры на другую бумагу"
                          disabled={isSaving || !canAddPaper}
                          onClick={() => {
                            change(withPaperCopied(papers, paperIndex));
                            focusLastPaper();
                          }}
                        >
                          <CopyIcon className={styles.actionIcon} />
                        </IconAction>
                      )}
                      <IconAction
                        label={`Убрать размер ${size.width || "…"} × ${size.height || "…"}`}
                        disabled={isSaving || lineCount === 1}
                        onClick={() => {
                          change(withoutSize(papers, paperIndex, sizeIndex));
                          focusAfterUpdate(() => addButton.current?.focus());
                        }}
                      >
                        <TrashIcon className={styles.actionIcon} />
                      </IconAction>
                    </td>
                  </tr>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
      <div className={styles.actions}>
        <Button ref={addButton} disabled={isSaving || isLastPaperFull} onClick={() => add()}>
          Добавить размер
        </Button>
        <PrintSizePresets
          label="или сразу:"
          disabled={isSaving || isLastPaperFull}
          // A size the last paper has already is not offered again.
          isTaken={(width, height) => hasSize(lastPaper?.sizes ?? [], width, height)}
          onPick={(width, height) => add(width, height)}
        />
        <Button
          className={styles.addPaper}
          variant="text"
          disabled={isSaving || !canAddPaper}
          onClick={() => {
            change([...papers, emptyPrintPaperRow()]);
            focusLastPaper();
          }}
        >
          + Бумага
        </Button>
      </div>
    </div>
  );
}
