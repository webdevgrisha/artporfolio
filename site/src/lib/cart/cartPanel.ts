/** The id of the panel of the cart (CartPanel), which every page has. */
export const cartPanelId = "cart-panel";

/** The event on the panel as it opens, for its script to draw the cart afresh. */
export const cartPanelOpenEvent = "cartpanelopen";

/**
 * Opens the panel of the cart over the page, from wherever the visitor asks for it: the link of the
 * header or of the menu, which it closes first, or the button that adds a work. False when the page
 * has no panel, so a link goes on to the page of the cart instead.
 */
export function openCartPanel(): boolean {
  const panel = document.getElementById(cartPanelId);

  if (!(panel instanceof HTMLDialogElement)) return false;

  // The menu, as any other modal dialog, gives way to the panel: one window at a time.
  for (const open of document.querySelectorAll<HTMLDialogElement>("dialog[open]")) {
    if (open !== panel) open.close();
  }

  if (!panel.open) panel.showModal();
  panel.dispatchEvent(new CustomEvent(cartPanelOpenEvent));

  return true;
}
