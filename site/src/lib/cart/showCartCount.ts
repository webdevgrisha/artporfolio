import { onCartChange } from "@/lib/cart/onCartChange";
import { storedCart } from "@/lib/cart/storedCart";
import { withValues } from "@/lib/i18n/withValues";

/**
 * Shows how many works the cart holds in every `[data-cart-count]` of the page, by the text that
 * attribute gives with its `{count}`, such as «({count})», and keeps it as the cart changes, here
 * or in another tab. A line is one work, the original or prints of it: three prints are one work.
 * An empty cart shows nothing there.
 */
export function showCartCount(): void {
  const show = () => {
    const count = storedCart().length;

    for (const element of document.querySelectorAll<HTMLElement>("[data-cart-count]")) {
      element.textContent =
        count === 0 ? "" : withValues(element.dataset.cartCount ?? "{count}", { count });
    }
  };

  onCartChange(show);
  show();
}
