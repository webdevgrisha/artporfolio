/**
 * Changes the gallery so that its parts move rather than jump: each card is named by its work while
 * the change is drawn (GalleryWorks), as are the bar and the filters (the page of the gallery), so
 * a work in both states moves to its new place and the others fade out and in. Where the browser
 * has no view transitions, or the visitor asked for less motion, the change is made at once.
 */
export function moveGallery(gallery: HTMLElement, change: () => void): void {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    return;
  }

  gallery.setAttribute("data-gallery-moving", "");
  document
    .startViewTransition(change)
    .finished.finally(() => gallery.removeAttribute("data-gallery-moving"));
}
