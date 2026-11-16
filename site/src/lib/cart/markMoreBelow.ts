/**
 * Marks the list of works in `panel` `data-more-below` while more of them lie under its foot, for
 * a browser that cannot tie a style to a scroll (`animation-timeline`), as Firefox: its style then
 * draws the same line over the total as the scroll draws elsewhere (CartContents). The list is
 * drawn afresh by the server, so it is found again on every change; where the browser ties the
 * style to the scroll itself, this does nothing.
 */
export function markMoreBelow(panel: HTMLElement): void {
  if (CSS.supports("animation-timeline: scroll()")) return;

  const mark = (): void => {
    const lines = panel.querySelector<HTMLElement>("[data-cart-lines]");
    if (!lines) return;

    // A pixel short of the end counts as the end: scrolling may stop a fraction before it.
    const hidden = lines.scrollHeight - lines.clientHeight - lines.scrollTop > 1;
    lines.toggleAttribute("data-more-below", hidden);
  };

  // `scroll` does not bubble: caught on its way down.
  panel.addEventListener("scroll", mark, { capture: true, passive: true });
  new MutationObserver(mark).observe(panel, { childList: true, subtree: true });
  new ResizeObserver(mark).observe(panel);
}
