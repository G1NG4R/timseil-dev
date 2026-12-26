import { expect, test } from "@playwright/test";

test("a finger is offered no input at any width", async ({ page }) => {
  for (const width of [390, 899, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(page.getByLabel("terminal input — type help"), String(width)).toBeHidden();
    await expect(page.locator(".term-bar .term-queued").first(), String(width)).toBeVisible();
    await expect(page.locator(".term-bar .term-hint").first(), String(width)).toBeHidden();
  }
});
