import { type OriginalStatus, originalStatuses } from "@/entities/gallery";

/** What the form offers for the original: a status, or not for sale, which saves no original. */
export const originalFormStatuses = [...originalStatuses, "notForSale"] as const;

export type OriginalFormStatus = (typeof originalFormStatuses)[number];

/** What the admin reads for each choice; «оригинал» is masculine. */
const originalStatusLabels: Record<OriginalFormStatus, string> = {
  available: "В продаже",
  reserved: "Забронирован",
  sold: "Продан",
  notForSale: "Не продаётся",
};

/** The choices for the original, for sale first, as most are. */
export const originalStatusOptions: readonly { label: string; value: OriginalFormStatus }[] =
  originalFormStatuses.map((value) => ({ label: originalStatusLabels[value], value }));

/** The status of the original the server takes, or null for one not for sale. */
export function toOriginalStatus(status: OriginalFormStatus): OriginalStatus | null {
  return status === "notForSale" ? null : status;
}
