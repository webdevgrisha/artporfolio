import { cartChangeEvent, cartStorageKey } from "@/lib/cart/storedCart";

/** Calls `listener` whenever the cart changes: in this tab, or in another tab of the site. */
export function onCartChange(listener: () => void): void {
  document.addEventListener(cartChangeEvent, listener);
  window.addEventListener("storage", (event) => {
    // A null key: the whole storage was cleared.
    if (event.key === cartStorageKey || event.key === null) listener();
  });
}
