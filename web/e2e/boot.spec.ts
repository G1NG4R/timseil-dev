// I1's acceptance: the sequence plays once, moves nothing, and anybody can end
// it. ADR 0084.
//
// THE CLOCK IS PLAYWRIGHT'S wherever a test looks at the middle of the sequence.
// On the real one, "the key ended it" and "it was over anyway" look the same.

import { expect, test, type Page } from "@playwright/test";

const BOOT = "ts.boot";
const HEADLINE = 640;
const REST = 2400;

const stage = (page: Page) => page.evaluate(() => document.documentElement.dataset.boot ?? null);

/** Every value `data-boot` takes from the first byte on, `null` for its removal. */
async function recordStages(page: Page): Promise<() => Promise<(string | null)[]>> {
  await page.addInitScript(() => {
    const seen: (string | null)[] = [];
    Object.assign(window, { __boot: seen });
    new MutationObserver(() => {
      seen.push(document.documentElement.dataset.boot ?? null);
    }).observe(document, { attributes: true, attributeFilter: ["data-boot"], subtree: true });
  });
  return () => page.evaluate(() => (window as unknown as { __boot: (string | null)[] }).__boot);
}

async function expectAtRest(page: Page): Promise<void> {
  expect(await stage(page)).toBeNull();
  for (const selector of [".hero-headline", ".hero-eyebrow", ".hero-sub", ".hero-avail", ".term"]) {
    await expect(page.locator(selector).first(), selector).toHaveCSS("opacity", "1");
  }
  await expect(page.locator(".hero-decode")).toBeEmpty();
}

/** A first visit whose sequence stands still until the test moves the clock. */
async function frozen(page: Page): Promise<void> {
  await page.clock.install({ time: 0 });
  await page.goto("/work");
  await page.clock.pauseAt(60_000);
  await page.goto("/");
}

test("the first visit plays every stage, rests, and shifts nothing", async ({ page }) => {
  const stages = await recordStages(page);
  await page.addInitScript(() => {
    const shifts: number[] = [];
    Object.assign(window, { __shifts: shifts });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) shifts.push((entry as unknown as { value: number }).value);
    }).observe({ type: "layout-shift", buffered: true });
  });

  await page.goto("/");
  await expect.poll(() => stages().then((all) => all.at(-1)), { timeout: REST + 5_000 }).toBeNull();

  expect((await stages()).filter((value) => value !== null)).toEqual([
    "",
    " frame",
    " frame lines",
    " frame lines headline",
    " frame lines headline rows",
    " frame lines headline rows graph",
  ]);
  expect(await page.evaluate(() => (window as unknown as { __shifts: number[] }).__shifts)).toEqual([]);
  await expectAtRest(page);
});

test("the second visit in the same tab is at rest from the first byte", async ({ page }) => {
  const stages = await recordStages(page);
  await page.goto("/");
  await page.keyboard.press("Shift");
  await page.reload();
  expect(await stages()).toEqual([]);
  await expectAtRest(page);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), BOOT)).toBe("1");
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

for (const [name, act] of [
  ["a click", (page: Page) => page.mouse.click(5, 300)],
  ["a key", (page: Page) => page.keyboard.press("a")],
  ["a scroll", (page: Page) => page.evaluate(() => { window.scrollBy(0, 200); })],
] as [string, (page: Page) => Promise<void>][]) {
  test(`${name} ends it at once`, async ({ page }) => {
    await frozen(page);
    await page.clock.runFor(700);
    expect(await stage(page)).toBe(" frame lines headline");

    await act(page);
    await expect.poll(() => stage(page)).toBeNull();
    await expectAtRest(page);
  });
}

test("the glyphs lie over the headline and never in it", async ({ page }) => {
  await frozen(page);
  const h1 = page.locator("h1");
  const before = await h1.boundingBox();
  const sentence = await page.evaluate(() => document.querySelector("h1")?.firstChild?.textContent ?? "");

  await page.clock.runFor(HEADLINE + 300);

  const drawn = await page.evaluate(() => {
    const text = document.querySelector("h1")?.firstChild;
    if (!(text instanceof Text)) throw new Error("the headline is not a text node");
    const range = document.createRange();
    let at = 0;
    return [...document.querySelectorAll(".hero-decode-line")].flatMap((line) => {
      const settled = line.firstChild instanceof Text ? line.firstChild : null;
      if (settled === null || settled.data === "") return [];
      const from = text.data.indexOf(settled.data, at);
      at = from + settled.data.length;
      range.setStart(text, from);
      range.setEnd(text, from + 1);
      const real = range.getBoundingClientRect();
      range.setStart(settled, 0);
      range.setEnd(settled, 1);
      const over = range.getBoundingClientRect();
      return [{ from, dx: Math.abs(real.x - over.x), dy: Math.abs(real.y - over.y) }];
    });
  });

  expect(drawn.length).toBeGreaterThan(0);
  for (const line of drawn) {
    expect(line.from).toBeGreaterThanOrEqual(0);
    expect(line.dx).toBeLessThan(1);
    expect(line.dy).toBeLessThan(1);
  }
  await expect(page.getByRole("heading", { level: 1, name: sentence, exact: true })).toHaveCount(1);
  const [ink, own, overlay] = await page.evaluate(() => {
    const read = (selector: string) => {
      const element = document.querySelector(selector);
      if (element === null) throw new Error(`${selector} is not in the document`);
      return getComputedStyle(element);
    };
    return [read("h1").color, read("h1").webkitTextFillColor, read(".hero-decode").webkitTextFillColor];
  });
  expect(own, "the headline's own letters have no alpha").toMatch(/, 0\)$/);
  expect(overlay).toBe(ink);
  expect(await h1.boundingBox()).toEqual(before);

  await page.clock.runFor(REST);
  await expectAtRest(page);
});

test("a script that never arrives costs the decode and nothing else", async ({ page }) => {
  await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
  const stages = await recordStages(page);
  await page.goto("/");
  await expect.poll(() => stages().then((all) => all.at(-1)), { timeout: REST + 5_000 }).toBeNull();
  await expectAtRest(page);
});

test("blocked storage shows the page as it is", async ({ page }) => {
  const stages = await recordStages(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "sessionStorage", {
      get() {
        throw new DOMException("denied", "SecurityError");
      },
    });
  });
  await page.goto("/");
  expect(await stages()).toEqual([]);
  await expectAtRest(page);
});

test("reduced motion shows the page as it is, and writes nothing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const stages = await recordStages(page);
  await page.goto("/");
  expect(await stages()).toEqual([]);
  await expectAtRest(page);
  expect(await page.evaluate((key) => sessionStorage.getItem(key), BOOT)).toBeNull();
});

test("no other page plays it", async ({ page }) => {
  const stages = await recordStages(page);
  await page.goto("/work");
  expect(await stages()).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the page is complete", async ({ page }) => {
    await page.goto("/");
    for (const selector of [".hero-headline", ".hero-sub", ".term"]) {
      await expect(page.locator(selector).first(), selector).toHaveCSS("opacity", "1");
    }
  });
});

// The rig has no api, so the homepage has neither rows nor a graph. The gallery
// draws both from fixtures, and the stages are an attribute anybody can set.
test("rows and graph wait for their stage, and rest without the attribute", async ({ page }) => {
  await page.goto("/dev/components");
  const row = page.locator(".trn-row").first();
  const graph = page.locator(".upl-cols").first();
  const set = (value: string | null) =>
    page.evaluate((next) => {
      if (next === null) delete document.documentElement.dataset.boot;
      else document.documentElement.dataset.boot = next;
    }, value);

  await set(" frame lines headline");
  await expect(row).toHaveCSS("clip-path", "inset(0px 100% 0px 0px)");
  await expect(graph).toHaveCSS("clip-path", "inset(0px 100% 0px 0px)");

  await set(" frame lines headline rows");
  await expect(row).toHaveCSS("animation-name", "ts-wipe");
  await expect(graph).toHaveCSS("clip-path", "inset(0px 100% 0px 0px)");

  await set(" frame lines headline rows graph");
  await expect(graph).toHaveCSS("animation-name", "ts-wipe, boot-column");

  await set(null);
  await graph.evaluate((el) => { el.scrollIntoView({ block: "center" }); });
  await expect(row).toHaveCSS("clip-path", "none");
  await expect(graph).toHaveCSS("clip-path", "none");
});
