import type { OriginalStatus } from "@/entities/gallery";

/** What the admin reads for each status; «оригинал» is masculine. */
const originalStatusLabels: Record<OriginalStatus, string> = {
  available: "В продаже",
  reserved: "Забронирован",
  sold: "Продан",
};

/** The statuses of the original, for sale first, as most are. */
export const originalStatusOptions: readonly { label: string; value: OriginalStatus }[] = (
  ["available", "reserved", "sold"] as const
).map((value) => ({ label: originalStatusLabels[value], value }));
