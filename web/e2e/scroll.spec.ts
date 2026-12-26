// I2's acceptance: scrolling uncovers, scrolling back covers again, and nobody
// is ever left with half a page. ADR 0085.
//
// The rig has no api, so rows and graph come from the gallery, as in
// boot.spec.ts.

import { expect, test, type Page } from "@playwright/test";

import { ROUTES } from "./widths";

const GALLERY = "/dev/components";
const MOVES = [".reveal", ".trn-row", ".upl-cols"] as const;

interface Look {
  opacity: number;
  transform: string;
  clip: string;
}

/** Scrolls until `share` of the first match has entered at the bottom edge. */
async function enter(page: Page, selector: string, share: number): Promise<Look> {
  return page.evaluate(
    async ([query, part]) => {
      const element = document.querySelector(query);
      if (!(element instanceof HTMLElement)) throw new Error(`${query} is not in the document`);
      let top = 0;
      for (let at: HTMLElement | null = element; at !== null; at = at.offsetParent as HTMLElement | null) {
        top += at.offsetTop;
      }
      window.scrollTo(0, top + element.offsetHeight * part - document.documentElement.clientHeight);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
      const style = getComputedStyle(element);
      return { opacity: Number(style.opacity), transform: style.transform, clip: style.clipPath };
    },
    [selector, share] as const,
  );
}

const atRest = (look: Look) =>
  look.opacity === 1 && ["none", "matrix(1, 0, 0, 1, 0, 0)"].includes(look.transform) && !/[1-9]/.test(look.clip);

/** Everything a scroll move still holds back although it is wholly in view. */
async function heldBack(page: Page): Promise<string[]> {
  return page.evaluate((selectors) => {
    const foot = document.documentElement.clientHeight;
    return [...document.querySelectorAll<HTMLElement>(selectors.join())].flatMap((element) => {
      const box = element.getBoundingClientRect();
      if (box.height === 0 || box.bottom > foot || box.top < 0) return [];
      const style = getComputedStyle(element);
      const held = style.opacity !== "1" || /[1-9]/.test(style.clipPath);
      return held ? [`${element.className}: ${style.opacity} ${style.clipPath}`] : [];
    });
  }, MOVES);
}

for (const selector of MOVES) {
  test(`${selector} follows the scroll in both directions`, async ({ page }) => {
    await page.goto(GALLERY);

    const before = await enter(page, selector, 0.05);
    expect(atRest(before), JSON.stringify(before)).toBe(false);

    const inside = await enter(page, selector, 1.1);
    expect(atRest(inside), JSON.stringify(inside)).toBe(true);

    expect(await enter(page, selector, 0.05)).toEqual(before);
  });
}

for (const route of [...ROUTES, GALLERY]) {
  test(`${route} holds nothing back that is in view, at the top or at the end`, async ({ page }) => {
    await page.goto(route);
    await expect.poll(() => page.evaluate(() => document.documentElement.dataset.boot ?? null)).toBeNull();
    expect(await heldBack(page)).toEqual([]);

    await page.evaluate(() => { window.scrollTo(0, document.documentElement.scrollHeight); });
    await expect.poll(() => heldBack(page)).toEqual([]);
  });
}

test("a scroll through the whole gallery shifts nothing", async ({ page }) => {
  await page.goto(GALLERY);
  const shifts = await page.evaluate(async () => {
    const seen: number[] = [];
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) seen.push((entry as unknown as { value: number }).value);
    }).observe({ type: "layout-shift" });
    const step = document.documentElement.clientHeight / 2;
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) {
      window.scrollTo(0, y);
      await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    }
    return seen;
  });
  expect(shifts).toEqual([]);
});

/** Nothing on the page may move, wherever the reader is. */
async function expectStill(page: Page): Promise<void> {
  for (const selector of MOVES) {
    const look = await enter(page, selector, 0.05);
    expect(atRest(look), `${selector} ${JSON.stringify(look)}`).toBe(true);
  }
}

test("reduced motion leaves everything in place", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(GALLERY);
  await expectStill(page);
});

test("print leaves everything in place", async ({ page }) => {
  await page.goto(GALLERY);
  await page.emulateMedia({ media: "print" });
  await expectStill(page);
});

test("a browser without scroll timelines shows everything at once", async ({ page }) => {
  let hidden = 0;
  await page.route(/\.css(\?|$)/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/@supports\s*\(animation-timeline:\s*view\(\)\)/g, () => {
      hidden += 1;
      return "@supports (animation-timeline: unknown-here)";
    });
    await route.fulfill({ response, body });
  });
  await page.goto(GALLERY);
  expect(hidden, "the stylesheet no longer guards its scroll moves").toBeGreaterThan(1);
  await expectStill(page);
  // A request still in flight here would fail whichever test runs next.
  await page.unrouteAll({ behavior: "wait" });
});
