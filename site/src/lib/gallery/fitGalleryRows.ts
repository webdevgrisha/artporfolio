import { alignCardLines } from "@/lib/gallery/alignCardLines";
import { justifiedRows } from "@/lib/gallery/justifiedRows";
import { contentUpdateEvent } from "@/lib/site/contentUpdate";

/**
 * Breaks the works of the gallery into rows nearest their target height (justifiedRows) and gives
 * each card the height of its row, which the list turns into its width (GalleryWorks). Without it
 * the list lays out the works that fit, row after row, which can leave a work alone in its row.
 * Then it brings the lines of the cards of each row level (alignCardLines).
 *
 * Again when the width of the list changes, as the filters open beside it or the screen turns, and
 * when the list is replaced (liveGallery): there, before the change is drawn, so the works move to
 * their new rows at once. And once the fonts have come, as they change how the titles break.
 */
export function fitGalleryRows(): void {
  const observer = new ResizeObserver((entries) => {
    for (const { target } of entries) {
      if (target instanceof HTMLElement) fitRows(target);
    }
  });

  const observe = () => {
    observer.disconnect();

    const grid = document.querySelector<HTMLElement>("[data-gallery-grid]");

    if (grid) {
      fitRows(grid);
      observer.observe(grid);
    }
  };

  observe();
  document.addEventListener(contentUpdateEvent, observe);
  void document.fonts.ready.then(() => {
    const grid = document.querySelector<HTMLElement>("[data-gallery-grid]");

    if (grid) alignCardLines(grid);
  });
}

/** The width each list was last fitted to, so a change of its height alone does nothing. */
const fittedWidths = new WeakMap<HTMLElement, number>();

function fitRows(grid: HTMLElement): void {
  const items = [...grid.children].filter((item) => item instanceof HTMLLIElement);
  const width = grid.clientWidth;
  const first = items[0];
  const photo = first?.querySelector(".photo");

  if (!first || !photo || fittedWidths.get(grid) === width) return;
  fittedWidths.set(grid, width);

  const style = getComputedStyle(grid);
  const rows = justifiedRows(
    items.map((item) => Number(item.style.getPropertyValue("--ratio"))),
    {
      // What a card adds to its photo, as the list draws it.
      frame: first.getBoundingClientRect().width - photo.getBoundingClientRect().width,
      gap: Number.parseFloat(style.columnGap),
      minCardWidth: Number.parseFloat(style.getPropertyValue("--card-min-width")),
      target: Number.parseFloat(style.getPropertyValue("--row-target")),
      width,
    },
  );

  for (const { end, height, start } of rows) {
    for (const item of items.slice(start, end)) {
      item.style.setProperty("--row-height", `${height}px`);
    }
  }

  grid.setAttribute("data-justified", "");
  alignCardLines(grid);
}
