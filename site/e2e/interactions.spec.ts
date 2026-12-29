import type { Page } from "@playwright/test";

import { expect, firstWorkPath, test } from "./support";

/** Whether the page is laid out for a phone, where the header leaves its controls to the menu. */
function isPhone(page: Page): boolean {
  return (page.viewportSize()?.width ?? 0) < 700;
}

test.describe("on a desktop", () => {
  test.beforeEach(({ page }) => {
    test.skip(isPhone(page), "the header of a phone keeps these controls in the menu");
  });

  test("the theme changes and stays chosen", async ({ page, problems: _ }) => {
    await page.goto("/en/about");
    await page.emulateMedia({ colorScheme: "light" });
    await page.getByRole("button", { name: "Switch to the dark theme" }).click();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.reload();

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.getByRole("button", { name: "Switch to the light theme" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });

  test("the language changes on the same page", async ({ page, problems: _ }) => {
    await page.goto("/en/about");
    await page.getByRole("button", { name: /Language/ }).click();
    await page.getByRole("link", { name: "Русский" }).click();

    await expect(page).toHaveURL(/\/ru\/about$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
  });
});

test.describe("on a phone", () => {
  test.beforeEach(({ page }) => {
    test.skip(!isPhone(page), "only the header of a phone opens the menu");
  });

  test("the menu opens and closes from the keyboard, and gives the focus back", async ({
    page,
    problems: _,
  }) => {
    await page.goto("/en/about");

    // The one of the header; the hero has one too, which a keyboard skips.
    const menuButton = page.getByRole("banner").getByRole("button", { name: "Menu" });

    // From the keyboard, which the focus is given back for: Safari never focuses a tapped button.
    await menuButton.focus();
    await page.keyboard.press("Enter");

    const menu = page.getByRole("dialog", { name: "Menu" });

    await expect(menu).toBeVisible();
    await expect(menu.getByRole("link", { name: "Gallery" })).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(menu).toBeHidden();
    await expect(menuButton).toBeFocused();
  });
});

test("a filter of the gallery shows its works without a new page", async ({
  page,
  problems: _,
}) => {
  await page.goto("/en/gallery");
  // A mark that a new page would lose.
  await page.evaluate(() => Object.assign(window, { stayed: true }));

  const found = page.locator("[data-gallery-found]");
  const before = await found.textContent();

  await page.getByRole("button", { name: "Filters" }).click();
  await page.locator("summary", { hasText: "Availability" }).click();
  // With its script the gallery follows a choice at once; its button is for a page without one.
  await page.getByRole("checkbox", { name: /For sale/ }).check();

  await expect(page).toHaveURL(/[?&]availability=available/);
  await expect(found).not.toHaveText(before ?? "");
  expect(await page.evaluate(() => "stayed" in window)).toBe(true);
});

test("a work goes into the cart", async ({ page, problems: _ }) => {
  await page.goto(await firstWorkPath(page, "en", "?availability=available"));
  await page.getByRole("button", { name: "Add to cart" }).first().click();

  await expect(page.getByRole("status").filter({ hasText: "Added to cart" })).toBeAttached();

  await page.goto("/en/cart");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Shopping cart\s*\(1\)/);
});
