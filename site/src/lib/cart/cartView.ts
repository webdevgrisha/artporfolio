import { Idiomorph } from "idiomorph";
import { workOffers } from "@/lib/api/gallery";
import type { CartLine } from "@/lib/cart/cartLines";
import { onCartChange } from "@/lib/cart/onCartChange";
import { storeCart, storedCart } from "@/lib/cart/storedCart";
import { baseCurrency } from "@/lib/site/currency";
import { visitorCurrency } from "@/lib/site/visitorCurrency";

/** What the cart shows: nothing yet, its lines, that it is empty, or that they could not come. */
type CartState = "loading" | "ready" | "empty" | "error";

/** A cart on the page: drawn again by `refresh()`, as when the panel that holds it opens. */
export interface CartView {
  refresh: () => Promise<void>;
}

/**
 * Runs the cart in `host`, the page of the cart or the panel: asks the server of the site to draw
 * what the browser keeps (the `contents` piece, by `data-endpoint`) and shows it in its
 * `[data-cart-body]`, or its `[data-cart-empty]` or `[data-cart-error]` instead. The buttons of
 * the lines change the cart, and the cart is drawn again whenever it changes, here or in another
 * tab, and when the visitor picks another currency. While `isShown()` is false, as for a closed
 * panel, it waits for `refresh()`.
 *
 * The focus stays on the button the visitor pressed, which the new lines draw again; when its line
 * is gone, it goes to `[data-cart-focus]`, such as the heading. `[data-cart-status]` tells a screen
 * reader the new total, which `[data-cart-total]` of the lines words.
 */
export function cartView(host: HTMLElement, isShown: () => boolean = () => true): CartView {
  const endpoint = host.dataset.endpoint ?? "";
  const body = host.querySelector<HTMLElement>("[data-cart-body]");
  const status = host.querySelector<HTMLElement>("[data-cart-status]");
  let request: AbortController | undefined;
  /** Whether the visitor changed the cart here, so the new total is read out. */
  let changedHere = false;

  const empty = host.querySelector<HTMLElement>("[data-cart-empty]");
  const failure = host.querySelector<HTMLElement>("[data-cart-error]");

  /** Shows `state`; while new lines load, the old ones stay in sight. */
  function show(state: CartState): void {
    host.toggleAttribute("aria-busy", state === "loading");
    if (body) body.hidden = state === "empty" || state === "error";
    if (empty) empty.hidden = state !== "empty";
    if (failure) failure.hidden = state !== "error";
  }

  async function refresh(): Promise<void> {
    const lines = storedCart();

    request?.abort();

    if (lines.length === 0) {
      const focusKey = focusedKey();

      body?.replaceChildren();
      show("empty");
      restoreFocus(focusKey);
      return;
    }

    request = new AbortController();
    show("loading");

    let html: string;

    try {
      const response = await fetch(endpoint, {
        body: JSON.stringify({
          currency: visitorCurrency() ?? baseCurrency,
          lines: lines.map(({ offer, quantity, workId }) => ({ offer, quantity, workId })),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
        signal: request.signal,
      });

      if (!response.ok) throw new Error(`The cart answered ${response.status}`);
      html = await response.text();
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
      console.error("The cart could not be drawn:", error);
      show("error");
      return;
    }

    if (!body) return;

    const focusKey = focusedKey();

    // Into an empty cart its lines come in one after another (CartContents); from then on, a line
    // put in comes in alike, and what is only drawn again stays still.
    if (body.childElementCount === 0) host.dataset.cartArriving = "";

    // HTML of the server of the site itself, drawn by its components. Changed in place, only where
    // it differs: the list keeps where it was scrolled to, each line (by its `id`) its photo. The
    // page marks a photo once shown (`data-loaded`), which the new HTML lacks: the mark stays, or
    // the photo would fade in again.
    Idiomorph.morph(body, html, {
      callbacks: {
        beforeAttributeUpdated: (name, _element, change) =>
          !(name === "data-loaded" && change === "remove"),
      },
      morphStyle: "innerHTML",
    });
    show("ready");
    restoreFocus(focusKey);
    if (changedHere && status) {
      status.textContent =
        host.querySelector<HTMLElement>("[data-cart-total]")?.dataset.cartTotal ?? "";
    }
    changedHere = false;
  }

  /** The key of the button of a line that has the focus, to find it again in the new lines. */
  function focusedKey(): string | undefined {
    const focused = document.activeElement;

    return focused instanceof HTMLElement && host.contains(focused)
      ? focused.dataset.focusKey
      : undefined;
  }

  function restoreFocus(key: string | undefined): void {
    if (key === undefined) return;

    const again = [...host.querySelectorAll<HTMLElement>("[data-focus-key]")].find(
      (element) => element.dataset.focusKey === key && !element.matches(":disabled"),
    );

    (again ?? host.querySelector<HTMLElement>("[data-cart-focus]"))?.focus();
  }

  /** The cart with the line of `line` changed by `change`, or taken out when it gives null. */
  function changeLine(line: HTMLElement, change: (stored: CartLine) => CartLine | null): void {
    const { offer, workId } = line.dataset;

    if (!workOffers.some((known) => known === offer) || workId === undefined) return;

    changedHere = true;
    storeCart(
      storedCart().flatMap((stored) =>
        stored.workId === workId && stored.offer === offer ? (change(stored) ?? []) : [stored],
      ),
    );
  }

  host.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const button = event.target.closest<HTMLButtonElement>("button");
    const line = button?.closest<HTMLElement>("[data-cart-line]");

    if (button?.matches("[data-cart-retry]")) {
      void refresh();
      return;
    }

    if (!button || !line) return;

    if (button.matches("[data-cart-remove]")) {
      changeLine(line, () => null);
      return;
    }

    const step = Number(button.dataset.cartStep);

    if (step === 0 || Number.isNaN(step)) return;

    // From what the line shows, which may be fewer than were asked when fewer are left.
    const quantity = Number(line.dataset.quantity) + step;
    const available = Number(line.dataset.available);

    if (quantity < 1 || quantity > available) return;

    // Shown at once; the price follows as the cart is drawn again.
    line.dataset.quantity = String(quantity);
    const value = line.querySelector("[data-cart-quantity]");

    if (value) value.textContent = String(quantity);
    changeLine(line, (stored) => ({ ...stored, quantity }));
  });

  const refreshWhenShown = () => {
    if (isShown()) void refresh();
  };

  onCartChange(refreshWhenShown);
  document.addEventListener("currencychange", refreshWhenShown);

  return { refresh };
}
