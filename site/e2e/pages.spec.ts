import { expect, firstWorkPath, pageTitle, scrollsSideways, test } from "./support";

const pages = ["", "/about", "/contact", "/projects", "/gallery", "/cart"];

/** English, the language the artist writes in, one written right to left and one of CJK. */
const languages = [
  { dir: "ltr", lang: "en" },
  { dir: "ltr", lang: "ru" },
  { dir: "rtl", lang: "ar" },
  { dir: "ltr", lang: "ja" },
];

for (const { dir, lang } of languages) {
  test.describe(`in ${lang}`, () => {
    for (const path of pages) {
      test(`/${lang}${path} opens whole`, async ({ page, problems: _ }) => {
        const response = await page.goto(`/${lang}${path}`);

        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator("html")).toHaveAttribute("dir", dir);
        await expect(pageTitle(page)).toHaveText(/\S/);
        expect(await scrollsSideways(page), "the page fits its window").toBe(false);
      });
    }

    test("a work opens whole", async ({ page, problems: _ }) => {
      const response = await page.goto(await firstWorkPath(page, lang));

      expect(response?.status()).toBe(200);
      await expect(pageTitle(page)).toHaveText(/\S/);
      expect(await scrollsSideways(page), "the page fits its window").toBe(false);
    });
  });
}

test("an unknown page answers 404", async ({ page }) => {
  const response = await page.goto("/en/no-such-page");

  expect(response?.status()).toBe(404);
});
