/**
 * Where the focus goes once the gallery is replaced (liveGallery): read as it is replaced, since the
 * visitor may move on while the new list loads.
 *
 * - "elsewhere": the visitor is outside the gallery, and the focus stays where they are.
 * - Otherwise a function that finds, in the new gallery, what takes the place of what had the
 *   focus: the same filter or button; for a value taken off, the one after it, or the button of
 *   the filters when none is left; the gallery itself when nothing does. It finds nothing when
 *   nothing had the focus, as after a click in Safari.
 */
export function focusToReturn(gallery: HTMLElement): "elsewhere" | (() => HTMLElement | null) {
  const active = document.activeElement;

  if (!(active instanceof HTMLElement) || active === document.body) return () => null;
  if (!gallery.contains(active)) return "elsewhere";

  const counterpart = findCounterpart(gallery, active);

  return () => counterpart() ?? gallery;
}

function findCounterpart(gallery: HTMLElement, active: HTMLElement): () => HTMLElement | null {
  if (active instanceof HTMLInputElement) {
    const { name, value } = active;

    return () =>
      [...gallery.querySelectorAll<HTMLInputElement>("input")].find(
        (input) => input.name === name && input.value === value,
      ) ?? null;
  }

  // A button that opens a panel, such as the order, or a link in that panel: the panel shuts as
  // the link is followed, and its button keeps the focus.
  const panel = active.getAttribute("popovertarget") ?? active.closest("[popover]")?.id;

  if (panel) {
    return () => gallery.querySelector<HTMLElement>(`[popovertarget="${CSS.escape(panel)}"]`);
  }

  const chosen = active.closest("[data-chosen]");

  if (chosen) {
    const index = [...chosen.querySelectorAll("a")].indexOf(active as HTMLAnchorElement);

    return () => {
      const links = [...gallery.querySelectorAll<HTMLElement>("[data-chosen] a")];

      return links[index] ?? links.at(-1) ?? filtersToggle(gallery);
    };
  }

  if (active.matches("[data-filters-toggle]")) return () => filtersToggle(gallery);

  return () => null;
}

function filtersToggle(gallery: HTMLElement): HTMLElement | null {
  return gallery.querySelector<HTMLElement>("[data-filters-toggle]");
}
