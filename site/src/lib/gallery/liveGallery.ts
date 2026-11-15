import { moveGallery } from "@/lib/gallery/moveGallery";
import { contentUpdateEvent } from "@/lib/site/contentUpdate";

/**
 * Makes the gallery follow the visitor without leaving the page: a value chosen in the filters, an
 * order, a value taken off or another page fetch the gallery at its new address and replace the
 * part of the page that changes, as the address and the history of the browser do. Back and
 * forward go through the lists as through pages.
 *
 * The page marks the gallery `data-gallery-live` before it is drawn, which hides what only a page
 * without a script needs. Without it every choice is a new page of the server, which a script only makes smoother: the
 * screen does not go back to the top of the page for an instant, the filters keep the ones the
 * visitor opened, and the focus stays where it was. Whatever goes wrong, the page goes to the new
 * address as a link would.
 */
export function startLiveGallery(gallery: HTMLElement, status: HTMLElement): void {
  let request: AbortController | null = null;

  history.replaceState({ gallery: true }, "");

  /** The value of a filter that has the focus, to give it back in the new gallery. */
  function focusedValue(): string | null {
    const active = document.activeElement;

    return active instanceof HTMLInputElement && gallery.contains(active)
      ? `${active.name}=${active.value}`
      : null;
  }

  async function show(url: URL, { push, toTop }: { push: boolean; toTop: boolean }) {
    request?.abort();
    request = new AbortController();
    const { signal } = request;
    const focused = focusedValue();

    gallery.setAttribute("aria-busy", "true");

    let next: Document;

    try {
      const response = await fetch(url, {
        headers: { Accept: "text/html" },
        signal,
      });

      if (!response.ok) throw new Error(`The gallery answered ${response.status}`);
      next = new DOMParser().parseFromString(await response.text(), "text/html");
    } catch {
      if (!signal.aborted) location.assign(url);
      return;
    }

    const fresh = next.querySelector("[data-gallery]");

    if (fresh === null) {
      location.assign(url);
      return;
    }

    const replace = () => {
      // A later choice came while this one waited to be drawn: the gallery, its address and its
      // state of loading are that choice's. A skipped view transition still calls this.
      if (signal.aborted) return;

      const opened = new Set(
        [...gallery.querySelectorAll<HTMLDetailsElement>("details[data-facet][open]")].map(
          (facet) => facet.dataset.facet,
        ),
      );

      // The filters the visitor opened stay open, as they are now: opened before they are in the
      // page, so they are there at once rather than slide open again (GalleryFilters).
      for (const facet of fresh.querySelectorAll<HTMLDetailsElement>("details[data-facet]")) {
        if (opened.has(facet.dataset.facet)) facet.open = true;
      }

      gallery.replaceChildren(...fresh.childNodes);
      gallery.removeAttribute("aria-busy");

      // The button says whether the panel is open.
      gallery
        .querySelector("[data-filters-toggle]")
        ?.setAttribute("aria-expanded", String(gallery.hasAttribute("data-filters-open")));

      if (push) history.pushState({ gallery: true }, "", url);
      document.title = next.title;
      status.textContent = gallery.querySelector("[data-gallery-found]")?.textContent ?? "";
      document.dispatchEvent(new CustomEvent(contentUpdateEvent));

      const input = [...gallery.querySelectorAll<HTMLInputElement>("input[type=checkbox]")].find(
        ({ name, value }) => `${name}=${value}` === focused,
      );

      if (input) {
        input.focus({ preventScroll: true });
      } else if (toTop) {
        gallery.focus({ preventScroll: true });
        gallery.scrollIntoView({ block: "start" });
      }
    };

    moveGallery(gallery, replace);
  }

  /** The address of the form as it is filled, without the anchor: the page stays where it is. */
  function formUrl(form: HTMLFormElement): URL {
    const url = new URL(form.action);
    const data = new FormData(form);

    url.hash = "";
    url.search = new URLSearchParams(
      [...data].map(([name, value]) => [name, String(value)]),
    ).toString();
    return url;
  }

  gallery.addEventListener("change", (event) => {
    const form = event.target instanceof Element ? event.target.closest("form") : null;

    if (form) void show(formUrl(form), { push: true, toTop: false });
  });

  gallery.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement)) return;

    event.preventDefault();
    void show(formUrl(event.target), { push: true, toTop: false });
  });

  // A link to the gallery itself, such as another page of it or a value taken off.
  gallery.addEventListener("click", (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;

    if (
      !(link instanceof HTMLAnchorElement) ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      link.origin !== location.origin ||
      link.pathname !== location.pathname
    ) {
      return;
    }

    event.preventDefault();
    link.closest<HTMLElement>("[popover]")?.hidePopover();

    const url = new URL(link.href);

    url.hash = "";
    void show(url, {
      push: true,
      toTop: link.closest("[data-gallery-pages]") !== null,
    });
  });

  window.addEventListener("popstate", () => {
    void show(new URL(location.href), { push: false, toTop: false });
  });
}
