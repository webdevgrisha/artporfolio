import clsx from "clsx";
import React from "react";
import { useFormContext, useFormState, useWatch } from "react-hook-form";

import { type GalleryPaper, maxPrintPapers, maxPrintSizes } from "@/entities/gallery";
import { useFocusAfterUpdate } from "@/shared/lib/useFocusAfterUpdate";
import { Button } from "@/shared/ui/button";
import { CopyIcon, TrashIcon } from "@/shared/ui/icon";
import { IconAction } from "@/shared/ui/icon-button";
import { Select } from "@/shared/ui/select";

import { tidyPriceText } from "../../work/model/workPriceInput";
import { toTitleOptions } from "../../work/model/workReferences";
import type { PrintFormValues } from "../model/printFormSchema";
import type { PrintPaperRow } from "../model/printRows";
import {
  sizeOf,
  withoutSize,
  withSizeDuplicated,
  withSizeMoved,
  withSizeOnPaper,
} from "../model/printSizeMoves";
import { PrintCellInput } from "./PrintCellInput";
import { PrintFinalPrice } from "./PrintFinalPrice";
import { PrintLineErrors } from "./PrintLineErrors";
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
 * A size is added with its paper to choose, so it never lands on a paper not meant; sizes added
 * before a paper is chosen keep together and take the paper chosen for any of them. A line is
 * duplicated the same way, its copy on no paper yet, to sell the size on another paper.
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
  // The paper, the two sides, how many are left, the price, the discount, the total and the actions.
  const columnCount = 8;
  const lineCount = papers.reduce((count, paper) => count + paper.sizes.length, 0);
  const unchosen = papers.find(({ paperId }) => paperId === "");
  // A new size joins the sizes with no paper yet, or starts them. They may go to a paper the print
  // is on already, so they need no paper left free, only room for one more on the form.
  const canAddSize = unchosen
    ? unchosen.sizes.length < maxPrintSizes
    : papers.length < maxPrintPapers;

  const change = (next: PrintPaperRow[]) =>
    setValue("papers", next, { shouldDirty: true, shouldValidate: formState.isSubmitted });

  // The paper of a line keeps its focus where the line has gone, among the sizes of that paper.
  const focusPaperOf = (sizeId: string) =>
    focusAfterUpdate(() =>
      body.current
        ?.querySelector<HTMLElement>(`[data-size-id="${sizeId}"] [role="combobox"]`)
        ?.focus(),
    );

  // A new line has no paper yet; its paper is focused to be chosen.
  const add = (width = "", height = "") => {
    const size = sizeOf(width, height);

    // Not checked at once even after a save failed: a line just added is empty, not wrong, and is
    // checked as its fields are filled or the form is saved again.
    setValue("papers", withSizeOnPaper(papers, "", size), { shouldDirty: true });
    focusPaperOf(size.id);
  };

  return (
    <div className={styles.root}>
      {/* A narrow screen scrolls the table, its actions kept in view at its end. */}
      <div className={styles.scroll}>
        <table className={styles.table}>
          <colgroup>
            <col className={styles.paperColumn} />
            <col span={3} />
            <col className={styles.priceColumn} />
            <col />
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
              <th scope="col" className={styles.groupStart}>
                Итого
              </th>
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
                  <React.Fragment key={size.id}>
                    <tr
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
                          disabled={isSaving}
                          deps={[sizes]}
                        />
                      </td>
                      <td>
                        <PrintCellInput
                          label="Высота, см"
                          name={`${name}.height`}
                          inputMode="decimal"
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
                          disabled={isSaving}
                        />
                      </td>
                      <td className={styles.groupStart}>
                        <PrintCellInput
                          label="Цена, $"
                          name={`${name}.price`}
                          inputMode="numeric"
                          disabled={isSaving}
                          deps={[`${name}.discount`]}
                          tidy={tidyPriceText}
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
                      <td className={clsx(styles.finalCell, styles.groupStart)}>
                        <PrintFinalPrice paperIndex={paperIndex} sizeIndex={sizeIndex} />
                      </td>
                      <td className={styles.actionCell}>
                        <IconAction
                          label={`Дублировать размер ${size.width || "…"} × ${size.height || "…"}`}
                          disabled={isSaving || !canAddSize}
                          onClick={() => {
                            const duplicated = withSizeDuplicated(papers, paperIndex, sizeIndex);

                            change(duplicated.papers);
                            if (duplicated.sizeId !== null) focusPaperOf(duplicated.sizeId);
                          }}
                        >
                          <CopyIcon className={styles.actionIcon} />
                        </IconAction>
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
                    <PrintLineErrors
                      columnCount={columnCount}
                      isFirstOfPaper={isFirstOfPaper}
                      paperIndex={paperIndex}
                      sizeIndex={sizeIndex}
                    />
                  </React.Fragment>
                );
              }),
            )}
          </tbody>
        </table>
      </div>
      <div className={styles.actions}>
        <Button ref={addButton} disabled={isSaving || !canAddSize} onClick={() => add()}>
          Добавить размер
        </Button>
        <PrintSizePresets
          label="или сразу:"
          disabled={isSaving || !canAddSize}
          onPick={(width, height) => add(width, height)}
        />
      </div>
    </div>
  );
}
