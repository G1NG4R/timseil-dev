import { expect, test } from "@playwright/test";

test("a finger gets the list of commands and no input, at any width", async ({ page }) => {
  for (const width of [390, 899, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByLabel("terminal input — type help"), String(width)).toBeHidden();
    await expect(page.locator(".term-bar .term-readonly").first(), String(width)).toBeVisible();
    for (const name of ["help", "projects", "contact", "clear"]) {
      await expect(page.locator(".term-body .term-readonly", { hasText: `  ${name}` }).first(), name).toBeVisible();
    }
    await expect(page.locator(".term-jump"), String(width)).toBeHidden();
    await expect(page.locator(".term-bar .term-hint").first(), String(width)).toBeHidden();
  }
});
