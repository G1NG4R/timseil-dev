/**
 * The 500 against its own edge list, on both documents it can be drawn in.
 *
 * The inside-the-chrome one is `/error-drill/stream`, the shape a visitor meets;
 * the root one is `/drill/root`, where app/global-error.tsx replaced the page.
 * widths.ts says why the lists are one edge and none.
 */
import { expect, test } from "@playwright/test";

import { at, edges, moved, type Probe } from "./sweep";
import { ERROR_IN_A_HOLE, ERROR_IN_THE_ROOT, ERROR_SWITCHES, ROOT_ERROR_SWITCHES } from "./widths";

const PROBES: readonly Probe[] = [
  { key: "head", kind: "computed", selector: ".er-head", prop: "font-size" },
  { key: "lede", kind: "computed", selector: ".er-lede", prop: "font-size" },
  { key: "note", kind: "computed", selector: ".er-note", prop: "font-size" },
  { key: "actions", kind: "computed", selector: ".er-actions", prop: "flex-direction" },
  { key: "panel", kind: "computed", selector: ".st-panel", prop: "font-size" },
  { key: "chromeHead", kind: "computed", selector: ".head", prop: "height" },
  { key: "nav", kind: "computed", selector: ".nav-desktop", prop: "display" },
  { key: "button", kind: "computed", selector: ".nav-button", prop: "display" },
];

const SWITCH_MOVES: Record<number, string[]> = {
  // The chrome switches to the menu button, ADR 0044, and nothing of the 500's
  // own moves with it.
  900: ["button", "chromeHead", "nav"],
};

test.describe("the 500 changes shape only where it is allowed to", () => {
  test("inside the chrome, every edge between 1440 and 390 is the chrome's", async ({ page }) => {
    await page.goto(ERROR_IN_A_HOLE);
    await expect(page.locator(".er-head")).toBeVisible();

    expect(await edges(page, PROBES)).toEqual([...ERROR_SWITCHES]);
  });

  test("and each switch moves what it is for", async ({ page }) => {
    await page.goto(ERROR_IN_A_HOLE);
    await expect(page.locator(".er-head")).toBeVisible();

    for (const width of ERROR_SWITCHES) {
      const wide = await at(page, width, PROBES);
      const narrow = await at(page, width - 1, PROBES);

      expect(moved(wide, narrow), `across ${String(width)}`).toEqual(SWITCH_MOVES[width]);
    }
  });

  // THE BROKEN CASE FOR THIS FILE: a probe list that finds nothing reports no
  // edges too. So the root page is first asserted to be there, with its panel,
  // and without the chrome whose absence is the point.
  test("in the root, the page is there and nothing switches", async ({ page }) => {
    await page.goto(ERROR_IN_THE_ROOT);
    await expect(page.locator(".er-head")).toBeVisible();
    await expect(page.locator(".st-panel")).toBeVisible();
    await expect(page.locator(".head")).toHaveCount(0);

    expect(await edges(page, PROBES)).toEqual([...ROOT_ERROR_SWITCHES]);
  });
});
