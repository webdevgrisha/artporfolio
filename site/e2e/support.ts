import { test as base, expect, type Page } from "@playwright/test";

/** What went wrong on a page while a test used it: errors of its scripts and failed requests. */
interface PageProblems {
  problems: string[];
}

/**
 * The test of a page that fails when the page logged an error, threw one or got an error answer
 * from its own origin: a page that looks right may still be broken for a script or a later step.
 */
export const test = base.extend<PageProblems>({
  problems: async ({ baseURL, page }, use) => {
    const problems: string[] = [];
    // From a new address until it is shown: WebKit fails the requests of the page being left,
    // such as a prefetch on hover, and its scripts report them, as no other engine does.
    let leaving = false;

    page.on("request", (request) => {
      if (request.isNavigationRequest() && request.frame() === page.mainFrame()) leaving = true;
    });
    page.on("domcontentloaded", () => {
      leaving = false;
    });
    page.on("console", (message) => {
      if (message.type() === "error" && !leaving) problems.push(`console: ${message.text()}`);
    });
    page.on("pageerror", (error) => {
      // A ResizeObserver whose callback resizes what it observes is called again in the next
      // frame; the browser only says so. Harmless, though WebKit reports it as an error.
      if (leaving || error.message.startsWith("ResizeObserver loop")) return;

      problems.push(`error: ${error.message}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 400 && baseURL && response.url().startsWith(baseURL)) {
        problems.push(`${response.status()}: ${response.url()}`);
      }
    });

    await use(problems);

    expect(problems, "the page had no errors").toEqual([]);
  },
});

export { expect };

/**
 * The address of the first work of the gallery in `language`, filtered by `query` such as
 * `?availability=available`, read in a tab of its own: leaving
 * the gallery while its scripts still load is no error of the page under test.
 */
export async function firstWorkPath(page: Page, language: string, query = ""): Promise<string> {
  const gallery = await page.context().newPage();

  try {
    await gallery.goto(`/${language}/gallery${query}`);

    const href = await gallery.locator("[data-work-link]").first().getAttribute("href");

    if (!href)
      throw new Error("The gallery shows no work: seed the emulators (pnpm emulators:seed)");

    return new URL(href, gallery.url()).pathname;
  } finally {
    await gallery.close();
  }
}

/** Whether the page is wider than its window, so that it scrolls sideways. */
export function scrollsSideways(page: Page): Promise<boolean> {
  return page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
}

/**
 * The one heading of the first level of a page, which may be hidden for the eye but not for a
 * screen reader. The panel of `astro dev` has headings of its own, never shown until opened.
 */
export function pageTitle(page: Page) {
  return page.locator("h1").filter({ visible: true });
}
