/** What deleting a work takes from the site: its photos, and its print if it has one. */
export function describeWorkDeletion(hasPrint: boolean): string {
  return hasPrint
    ? "Работа, все её фото и её принт пропадут с сайта. Это нельзя отменить."
    : "Работа и все её фото пропадут с сайта. Это нельзя отменить.";
}
