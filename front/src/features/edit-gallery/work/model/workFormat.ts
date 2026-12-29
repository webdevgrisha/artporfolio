import type { WorkFormat } from "@/entities/gallery";

/** What the admin reads for each format, in the form and in the table. */
const workFormatLabels: Record<WorkFormat, string> = {
  single: "Одна работа",
  diptych: "Диптих",
  triptych: "Триптих",
};

/** The formats to choose from, a single work first, as it is the usual one. */
export const workFormatOptions: readonly { label: string; value: WorkFormat }[] = (
  ["single", "diptych", "triptych"] as const
).map((value) => ({ label: workFormatLabels[value], value }));

/** The format as the admin reads it in the table: «Одна работа», «Диптих». */
export function formatWorkFormat(format: WorkFormat): string {
  return workFormatLabels[format];
}
