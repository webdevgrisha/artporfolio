/**
 * Puts the cart the server drew (`html`, CartContents) into `body` in place of what it shows,
 * changing only what changed. The list of works stays the same element and keeps where it was
 * scrolled to; a work whose frame shows the same photo keeps its frame, so the photo is not
 * loaded and faded in again. The rest of each line, its words, price and buttons, is new.
 *
 * When `body` shows no list yet, as on the first drawing, it simply takes the new one.
 */
export function redrawCart(body: HTMLElement, html: string): void {
  const template = document.createElement("template");

  // HTML of the server of the site itself, drawn by its components.
  template.innerHTML = html;

  const fresh = template.content;
  const list = body.querySelector<HTMLElement>("[data-cart-lines]");
  const freshList = fresh.querySelector<HTMLElement>("[data-cart-lines]");
  const contents = list?.parentElement;
  const freshContents = freshList?.parentElement;

  if (!list || !freshList || !contents || !freshContents || contents.parentElement !== body) {
    body.replaceChildren(fresh);
    return;
  }

  // Safari scrolls the list back as its lines change: it is put back where it was at the end, once
  // the total under it is back too, as until then the list is taller and could scroll less. Read
  // before the frames move, which leaves the old lines shorter.
  const scrolled = list.scrollTop;

  for (const line of freshList.querySelectorAll<HTMLElement>("[data-cart-line]")) {
    keepFrame(line, list);
  }

  list.replaceChildren(...freshList.children);

  // What stands around the list, such as the total, is new; the list stays where it is.
  contents.className = freshContents.className;
  for (const child of [...contents.children]) {
    if (child !== list) child.remove();
  }

  let before: Element = list;
  let afterList = false;

  for (const child of [...freshContents.children]) {
    if (child === freshList) {
      afterList = true;
      continue;
    }

    if (afterList) {
      before.after(child);
      before = child;
    } else {
      list.before(child);
    }
  }

  list.scrollTop = scrolled;
}

/**
 * Puts the frame `line` had in `list` into its new drawing, when it shows the same photo, named by
 * `data-cart-frame` (CartLine): its HTML is no longer the same, the page marks a photo once shown.
 */
function keepFrame(line: HTMLElement, list: HTMLElement): void {
  const { offer, workId } = line.dataset;
  const old = [...list.querySelectorAll<HTMLElement>("[data-cart-line]")].find(
    (candidate) => candidate.dataset.workId === workId && candidate.dataset.offer === offer,
  );
  const frame = line.querySelector<HTMLElement>("[data-cart-frame]");
  const oldFrame = old?.querySelector<HTMLElement>("[data-cart-frame]");
  const photo = frame?.dataset.cartFrame;

  if (frame && oldFrame && photo && oldFrame.dataset.cartFrame === photo) {
    frame.replaceWith(oldFrame);
  }
}
