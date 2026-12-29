import { http } from "@/shared/api/http";

import { printApiPath } from "./printApiPath";

/** Deletes the print of the work; the work stays. */
export function deleteGalleryPrint(workId: string): Promise<void> {
  return http.deleteResource({ path: printApiPath(workId) });
}
