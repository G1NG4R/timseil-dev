// J1's acceptance: a command register that looks like a shell and is not one.
// ADR 0086. The rig has no api, so the answers here are the ones without data;
// lib/terminal/terminal.test.ts holds what the data changes.

import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

import { TAGS, carriedRules } from "./axe";
import { HOME_REGIONS, settled } from "./streaming";

const NARROW = 720;

const input = (page: Page) => page.getByLabel("terminal input — type help");
const output = (page: Page) => page.locator(".term-out");

const rain = (page: Page) => page.locator('.term-out[aria-hidden="true"]');
const rowHeights = (page: Page) => rain(page).evaluateAll((rows) => rows.map((row) => row.clientHeight));
const lineHeight = (page: Page) => output(page).first().evaluate((line) => line.clientHeight);

async function run(page: Page, command: string): Promise<void> {
  await input(page).fill(command);
  await input(page).press("Enter");
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test.describe("below 720", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) >= NARROW, "the session has its own tests");

  test("the frame is a strip and offers nothing", async ({ page }) => {
    await expect(page.locator(".term-bar .term-queued").first()).toBeVisible();
    await expect(page.locator(".term-bar .term-hint").first()).toBeHidden();
    await expect(page.locator(".term-body").first()).toBeHidden();
    await expect(input(page)).toBeHidden();
  });
});

test.describe("from 720 on", () => {
  test.skip(({ viewport }) => (viewport?.width ?? 0) < NARROW, "there is no input below 720");

  test.beforeEach(async ({ page }) => {
    await settled(page, HOME_REGIONS);
  });

  test("the frame says what can be typed and no longer says later", async ({ page }) => {
    await expect(page.locator(".term-bar .term-hint").first()).toBeVisible();
    await expect(page.locator(".term-body .term-hint").first()).toBeVisible();
    for (const later of await page.locator(".term .term-queued").all()) await expect(later).toBeHidden();
  });

  test("a click in the empty body and real keys reach the input", async ({ page }) => {
    await expect(input(page)).toBeVisible();
    await expect(input(page)).not.toBeFocused();
    const box = await page.locator(".term-body").boundingBox();
    if (box === null) throw new Error("the terminal has no body");
    await page.mouse.click(box.x + box.width / 2, box.y + box.height - 40);
    await expect(input(page)).toBeFocused();

    await page.keyboard.type("whoami");
    await page.keyboard.press("Enter");
    await expect(output(page).first()).toHaveText("tim@vps:~$ whoami");
    await expect(output(page).nth(1)).toHaveText("Tim Seil — Junior DevOps Engineer · Luxembourg");
    await expect(input(page)).toHaveValue("");
  });

  test("a terminal that cannot load says so, and the next command tries again", async ({ page }) => {
    const chunks = "**/_next/static/chunks/*.js";
    await page.route(chunks, (route) => route.abort());
    await run(page, "whoami");
    await expect(output(page).last()).toHaveText("the terminal did not load — reload the page");

    await page.unroute(chunks);
    await run(page, "whoami");
    await expect(output(page).first()).toHaveText("tim@vps:~$ whoami");
  });

  test("markup typed as a command is a line of text", async ({ page }) => {
    const typed = "<img src=x onerror=alert(1)>";
    let dialogs = 0;
    page.on("dialog", (dialog) => {
      dialogs += 1;
      void dialog.dismiss();
    });

    await run(page, typed);
    await expect(output(page).first()).toHaveText(`tim@vps:~$ ${typed}`);
    await expect(page.locator(".term img")).toHaveCount(0);
    expect(dialogs).toBe(0);
  });

  test("a 100 KB paste is cut and the page keeps its width", async ({ page }) => {
    await input(page).focus();
    await page.keyboard.insertText("x".repeat(100_000));
    await expect(input(page)).toHaveValue("x".repeat(200));
    await input(page).press("Enter");
    await expect(output(page)).toHaveCount(3);

    const wide = await page.evaluate(() => {
      const body = document.querySelector(".term-body");
      return {
        page: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        body: body === null ? null : body.scrollWidth - body.clientWidth,
      };
    });
    expect(wide).toEqual({ page: 0, body: 0 });
  });

  test("a long session scrolls inside the frame and never the page", async ({ page }) => {
    const before = await page.evaluate(() => ({
      y: window.scrollY,
      height: document.documentElement.scrollHeight,
    }));
    for (let i = 0; i < 4; i++) await run(page, "help");

    const after = await page.evaluate(() => ({
      y: window.scrollY,
      height: document.documentElement.scrollHeight,
    }));
    expect(after).toEqual(before);
    await expect(input(page)).toBeInViewport();
    await expect
      .poll(() =>
        page.locator(".term-body").evaluate((node) => node.scrollHeight - node.clientHeight - node.scrollTop),
      )
      .toBeLessThanOrEqual(1);
  });

  test("typing costs no request", async ({ page }) => {
    await expect(input(page)).toBeVisible();
    const asked: string[] = [];
    page.on("request", (request) => {
      // The nav's links prefetch on their own clock, and the uplink polls on its.
      const prefetch = "next-router-prefetch" in request.headers();
      const script = request.resourceType() === "script";
      if (!prefetch && !script && !request.url().endsWith("/api/health")) asked.push(request.url());
    });
    for (const command of ["help", "stack", "projects", "work", "blog", "about", "cv", "contact", "nope"]) {
      await run(page, command);
    }
    await expect(output(page).last()).toHaveText("try help");
    expect(asked).toEqual([]);
  });

  test("clear leaves one line", async ({ page }) => {
    await run(page, "help");
    await run(page, "clear");
    await expect(output(page)).toHaveText(["buffer cleared — type help"]);
  });

  test("the rain ends by itself, and Escape ends it sooner", async ({ page }) => {
    await run(page, "matrix");
    await expect(output(page).last()).toHaveText("…ok. back to work.");
    await expect(rain(page)).toHaveCount(6);
    expect(await rowHeights(page), "a row of rain is squeezed to nothing").toEqual(Array(6).fill(await lineHeight(page)));

    await run(page, "clear");
    await page.clock.install();
    await run(page, "matrix");
    await page.clock.runFor(200);
    await input(page).press("Escape");
    await expect(output(page).last()).toHaveText("^C");
    const stopped = await output(page).count();
    await page.clock.runFor(2_000);
    await expect(output(page)).toHaveCount(stopped);
  });

  test("a command typed into the rain ends it", async ({ page }) => {
    await page.clock.install();
    await run(page, "matrix");
    await page.clock.runFor(100);
    await run(page, "cv");
    await page.clock.runFor(2_000);
    await expect(output(page).last()).toHaveText("cv [SOON]");
  });

  test("the used terminal has no accessibility violation", async ({ page }) => {
    await run(page, "help");
    await run(page, "nope");
    await expect(output(page).last()).toHaveCSS("opacity", "1");
    const { violations } = await new AxeBuilder({ page }).withTags(TAGS).include(".term").analyze();
    expect(violations.filter((v) => !carriedRules.has(v.id)).map((v) => v.id)).toEqual([]);
  });
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });
  test.skip(({ viewport }) => (viewport?.width ?? 0) < NARROW, "there is no input below 720");

  test("the rain is a still picture", async ({ page }) => {
    await page.clock.install();
    await run(page, "matrix");
    await expect(output(page).last()).toHaveText("…ok. back to work.");
    await expect(rain(page)).toHaveCount(6);
    expect(await rowHeights(page), "a row of rain is squeezed to nothing").toEqual(Array(6).fill(await lineHeight(page)));
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the frame promises no input", async ({ page }) => {
    await expect(input(page)).toHaveCount(0);
    await expect(page.locator(".term-bar .term-queued").first()).toBeVisible();
    await expect(page.locator(".term-hint").first()).toBeHidden();
  });
});
