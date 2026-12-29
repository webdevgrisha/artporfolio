/** The address of the print of one work in the API. */
export function printApiPath(workId: string): string {
  return `/gallery/prints/${encodeURIComponent(workId)}`;
}
