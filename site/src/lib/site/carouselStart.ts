import type { EmblaCarouselType } from "embla-carousel";

/** The rows of the page that have started, by their root (Carousel). */
const started = new WeakMap<HTMLElement, EmblaCarouselType>();

/** Tells what waits for the row `root` that it has started, as `carousel`. */
export function markCarouselStarted(root: HTMLElement, carousel: EmblaCarouselType): void {
  started.set(root, carousel);
  root.dispatchEvent(new CustomEvent("carouselstart", { detail: carousel }));
}

/**
 * Calls `callback` with the row `root` once it has started, at once if it has: a row starts when
 * it first has a size, which may come before or after the script that waits for it runs.
 */
export function whenCarouselStarts(
  root: HTMLElement,
  callback: (carousel: EmblaCarouselType) => void,
): void {
  const carousel = started.get(root);

  if (carousel) {
    callback(carousel);
    return;
  }

  root.addEventListener(
    "carouselstart",
    (event) => callback((event as CustomEvent<EmblaCarouselType>).detail),
    { once: true },
  );
}
