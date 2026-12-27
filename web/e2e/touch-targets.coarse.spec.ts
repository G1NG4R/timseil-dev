/**
 * The 44 x 44 rule, measured rather than grepped.
 *
 * This is debt 1 of #236, and the reason it is a measurement is a mistake that
 * already happened: the first consistency run grepped for `min-height:44px` and
 * missed seventeen chips. A target can reach 44 px through padding, through
 * line-height, through a pseudo-element that widens the hit area — and a grep
 * for one declaration sees none of those, in either direction.
 *
 * THE RULE HANGS ON `pointer: coarse`, NOT ON THE WIDTH. CLAUDE.md says so, and
 * it is why this file is `.coarse.spec.ts` and runs in one project. A narrow
 * desktop window is not a phone: it has a mouse, the rule does not apply, and a
 * measurement taken there would report a pass for something it never evaluated.
 */
import { expect, test, type Page } from "@playwright/test";

import { ERROR_IN_A_HOLE, HAS_LOG, HOME_LOG_ROWS, NOT_FOUND } from "./widths";

/** WCAG 2.2 AA asks for 24. This project's rule is 44, and 44 is what is checked. */
const MIN = 44;

/**
 * Everything a finger is meant to hit.
 *
 * Anchors without an href are left out because they are not targets. The glyphs
 * inside a control are not asked about separately either — the target is the
 * control, and `aria-hidden` spans are its decoration.
 */
const INTERACTIVE = [
  "a[href]",
  "button",
  '[role="button"]',
  "input:not([type=hidden])",
  "select",
  "textarea",
  "summary",
].join(", ");

interface Target {
  label: string;
  w: number;
  h: number;
}

/**
 * Every visible control inside `root`, with the box the browser gives it.
 *
 * getBoundingClientRect and not a style declaration: it is the rendered box,
 * padding and borders included, which is the thing a finger actually meets.
 */
async function measure(page: Page, root: string): Promise<Target[]> {
  return page.evaluate(
    ({ selector, within }) => {
      const host = document.querySelector(within);
      if (!host) return [];

      const out: Target[] = [];
      for (const el of Array.from(host.querySelectorAll(selector))) {
        const box = el.getBoundingClientRect();

        // A control the layout has collapsed to nothing is not a small target,
        // it is an absent one, and that is a different question.
        if (box.width === 0 && box.height === 0) continue;
        if (getComputedStyle(el).visibility === "hidden") continue;

        const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 32);
        out.push({
          label: `${el.tagName.toLowerCase()}.${el.className || "-"} ${JSON.stringify(
            el.getAttribute("aria-label") ?? text,
          )}`,
          w: Math.round(box.width * 100) / 100,
          h: Math.round(box.height * 100) / 100,
        });
      }
      return out;
    },
    { selector: INTERACTIVE, within: root },
  );
}

const tooSmall = (targets: Target[]) => targets.filter((t) => t.w < MIN || t.h < MIN);

/** The failure message is the measurement, so a red run does not need a rerun. */
const report = (targets: Target[]) =>
  `\n${tooSmall(targets)
    .map((t) => `    ${String(t.w)} x ${String(t.h)}  ${t.label}`)
    .join("\n")}\n`;

test.describe("targets a finger has to hit", () => {
  // The guard, and it runs first for a reason. Every assertion below is only
  // about the coarse-pointer rules if the browser actually reports a coarse
  // pointer; on a desktop context this whole file would pass while proving
  // nothing. #236 asks for exactly this line.
  test("the browser really reports a coarse pointer", async ({ page }) => {
    await page.goto("/");

    const pointer = await page.evaluate(() => ({
      coarse: matchMedia("(pointer: coarse)").matches,
      fine: matchMedia("(pointer: fine)").matches,
      hover: matchMedia("(hover: hover)").matches,
    }));

    expect(
      pointer,
      "this project exists to evaluate the coarse-pointer rules; if the browser " +
        "reports a fine pointer, every other test in this file is vacuous",
    ).toEqual({ coarse: true, fine: false, hover: false });
  });

  test("the header's controls are at least 44 x 44", async ({ page }) => {
    await page.goto("/");
    const targets = await measure(page, "header");

    expect(targets.length, "no interactive element found in the header").toBeGreaterThan(0);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  test("the open menu's controls are at least 44 x 44", async ({ page }) => {
    await page.goto("/");
    await page.locator("header button.nav-button").click();
    await expect(page.locator("dialog.menu")).toHaveAttribute("open", "");

    const targets = await measure(page, "dialog.menu");

    expect(targets.length, "the menu opened with nothing in it to press").toBeGreaterThan(5);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // U8, AND THE SAME MEASUREMENT IN THE OTHER LANGUAGE. German runs longer in
  // exactly the two places this block looks at: `SCHLIESSEN` in the menu bar
  // where `CLOSE` stood, and `ÜBER MICH` among four nav rows. Neither is a
  // height, which is why the question is a measurement rather than a glance —
  // a label that wraps changes the box the finger has to find, and the sheet
  // asks for 44 on the menu rows and 52 on the language chips.
  //
  // A SECOND ROUTE AND NOT A SECOND FILE. The rule is one rule; what changes is
  // the length of the words inside it.
  test("the open German menu's controls are at least 44 x 44", async ({ page }) => {
    await page.goto("/de");
    await page.locator("header button.nav-button").click();
    await expect(page.locator("dialog.menu")).toHaveAttribute("open", "");

    const targets = await measure(page, "dialog.menu");

    expect(targets.length, "the menu opened with nothing in it to press").toBeGreaterThan(5);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // THE CHIPS ARE ASKED FOR SEPARATELY BECAUSE THE SHEET ASKS FOR MORE OF THEM:
  // "Kopfknopf, Menüzeilen und Sprachchips liegen bei mindestens 44px, die
  // Chips bei 52". 44 is the floor the block above enforces for everything;
  // this is the one row that was drawn taller on purpose, and the only place
  // that number is written down in a test.
  test("the three language chips are the 52 the sheet draws", async ({ page }) => {
    await page.goto("/de");
    await page.locator("header button.nav-button").click();
    await expect(page.locator("dialog.menu")).toHaveAttribute("open", "");

    const chips = await measure(page, "dialog.menu .menu-langs");

    expect(chips.length, "the language row drew no chips").toBe(3);
    expect(
      chips.filter((chip) => chip.h < 52),
      report(chips),
    ).toEqual([]);
  });

  test("the footer's controls are at least 44 x 44", async ({ page }) => {
    await page.goto("/");
    const targets = await measure(page, "footer");

    // No count is asserted here. The footer may legitimately carry no control
    // on a page this early; what must not happen is a control that is too small.
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // #542. Raising the swatches to 44 made their row wider than a phone, and no
  // test noticed because the overflow checks run with a fine pointer. 559 and
  // 560 are the two sides of the switch that stacks the row.
  for (const path of ["/", "/de"]) {
    for (const width of [360, 390, 559, 560]) {
      test(`the footer stays inside ${path} at ${String(width)}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 844 });
        await page.goto(path);
        const swatches = page.locator("footer .theme-row [role='radio']");
        await expect(swatches).toHaveCount(7);

        const size = await page.evaluate(() => ({
          client: document.documentElement.clientWidth,
          scroll: document.documentElement.scrollWidth,
        }));
        expect(size).toEqual({ client: width, scroll: width });

        const rows = await swatches.evaluateAll((els) =>
          els.map((el) => Math.round(el.getBoundingClientRect().top)),
        );
        expect(new Set(rows).size, "rows of swatches").toBe(width < 390 ? 2 : 1);
      });
    }
  }

  // H3. The fourth block, and the first one about a page rather than about the
  // chrome — until this phase `<main>` on `/` held a heading, a sentence and a
  // description list, and there was nothing in it a finger could meet.
  //
  // A COUNT IS ASSERTED HERE AND NOT IN THE FOOTER, because the difference is
  // knowable. A run that measured nothing would otherwise be green — the shape
  // H2b found four times in one file, and the shape that let H5a ship a section
  // which had silently dropped its link.
  //
  // THREE SINCE H5c, AND THE THREE ARE NOT WHAT THEY WERE. Until that phase the
  // two were the ways back out of the SYS.02 and SYS.04 shells. There are no
  // shells left: SYS.02's way back is still here because this rig has no api and
  // its panel is therefore the empty one, SYS.04's is not — a section that drew
  // its rows offers no way back, which is Systems.tsx's rule — and the two that
  // replaced it are the log head's link to the case study and `ABOUT →` in the
  // foot, both of which are on the page whether anything answered or not.
  //
  // SIX SINCE H9c, AND THE THREE THAT WERE ADDED ARE THE POINT OF THIS BLOCK.
  // Each log row became a link, so this page went from three controls to six in
  // one commit — and every one of the three is a ROW, which is the shape that
  // passes a 44px rule by accident and could stop doing so the day the dek gets
  // shorter. The count is asserted for the same reason it always was: a run that
  // measured nothing would otherwise be green.
  //
  // AND TWO SINCE U2, WHICH IS THE SAME COUNT READ BACKWARDS. SYS.04 contributed
  // four of the six — its three row links and the `CASE STUDY →` in its head —
  // and the section is not drawn while the log is empty (ADR 0079). The number
  // is still asserted rather than loosened to "more than none", because that is
  // what makes it notice the day a row stops being a link; it just has two
  // values now, one per state of the log.
  //
  // THE ROWS ARE COUNTED, NOT TYPED: the two that stand without a log, the
  // head's `CASE STUDY →`, and one link per row SYS.04 draws. The six was the
  // three rows the corpus happened to hold, and the first entry after U2 is one.
  test("the homepage's own controls are at least 44 x 44", async ({ page }) => {
    await page.goto("/");
    // React reveals a streamed region after `load`, and until then the waiting
    // panel stands where the exit link will be: one control short (#429).
    await expect(page.locator("main .st-wait")).toHaveCount(0);
    const targets = await measure(page, "main");

    expect(targets.length, "no interactive element found on the homepage").toBe(
      HAS_LOG ? 3 + HOME_LOG_ROWS : 2,
    );
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // H6b, AND THE ROUTE IS THE POINT OF THE TEST. Every block above goes to `/`,
  // so the first control this site drew that is not chrome and not on the
  // homepage would have gone unmeasured while this file stayed green — the
  // shape H6a wrote down as "a sweep over seven widths can walk past a
  // component it never sees". layout.css has named `.chip` in the coarse rule
  // since G1 and nothing had ever rendered one.
  //
  // THE GALLERY, BECAUSE `/work` HAS NO ROWS IN THIS RIG. There is no api here,
  // so the page renders an outage panel and draws no chips at all; the only
  // place a finger can meet one is the fixture.
  test("the filter chips are at least 44 x 44", async ({ page }) => {
    await page.goto("/dev/components");
    const targets = await measure(page, ".work-filters");

    // Twenty in this fixture: four status chips, the stack sentinel and the
    // fifteen names `stackTags` derives from three systems. A floor rather than
    // that exact number, because the number is the fixture's and this test is
    // not about the fixture — what it must never do is pass having measured
    // nothing, which is the failure the assertion names.
    expect(targets.length, "no chip was measured").toBeGreaterThan(10);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // #362. The homepage draws no system row in this rig, so the arrow stood at
  // 8 x 18 in production while the homepage block above was green.
  test("a system row's arrow is at least 44 x 44", async ({ page }) => {
    await page.goto("/dev/components");
    const targets = await measure(page, ".sys-row:has(.sys-exit a) .sys-exit");

    expect(targets.length, "no system row with an arrow was measured").toBe(1);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });

  // H10b, AND IT IS HERE TO TURN A DECISION INTO A MEASUREMENT. The 404 draws a
  // ghost control — REPLAY GLITCH, `12px 4px` around 11px of mono, which is 35
  // tall before layout.css's coarse rule touches it. Artboard `1b` does not draw
  // it, so it is removed at 720 and never stands where `pointer: coarse` applies.
  // That is an argument, and this is the line that checks it holds.
  //
  // AND THE REST OF THE PAGE HAD NEVER BEEN MEASURED HERE AT ALL. H10a shipped
  // nine controls on this route while this file went to `/` and the gallery and
  // nowhere else — the blind spot H6b wrote down as "a sweep over seven widths
  // can walk past a component it never sees". Two of the nine are `.btn`, which
  // is `inline-block` and does take a `min-height`; five are flex columns and two
  // are anchors inside a flex row, which is what blockifies them. No form of it
  // was ever proven on this page.
  test("the 404's own controls are at least 44 x 44, and replay is not among them", async ({
    page,
  }) => {
    await page.goto(NOT_FOUND);
    const targets = await measure(page, "main");

    // Seven and not eight: two ways out and five mounted routes — and REPLAY
    // GLITCH absent. The count is the assertion that says so, because `tooSmall`
    // on a page whose one small control is hidden would be green either way. This
    // is the number that moves the day the 720 rule is dropped. It was nine until
    // H13c, when PRIVACY and IMPRINT moved from a hand-drawn row to the footer.
    expect(targets.length, "the 404 drew a different number of controls").toBe(7);
    expect(tooSmall(targets), report(targets)).toEqual([]);

    const footer = await measure(page, "footer");
    expect(footer.map((target) => target.label)).toEqual(
      expect.arrayContaining([
        expect.stringMatching(/privacy/i),
        expect.stringMatching(/imprint/i),
      ]),
    );
    expect(tooSmall(footer), report(footer)).toEqual([]);
  });

  // H13, AND IT IS THE SAME BLIND SPOT H6b AND H10b BOTH WROTE DOWN: a page that
  // ships two controls while this file goes somewhere else is a page whose
  // targets were argued, not measured. layout.css raises every `button` and
  // every `a` to 44 under `pointer: coarse`, which is an argument that covers
  // both of these — and stage H's own rule says the argument is not the
  // measurement ("Trefferflächen nachmessen, nicht greppen").
  //
  // THE ROUTE ONLY EXISTS WHILE THE DRILL IS OPEN. The rig sets
  // DEV_ERROR_DRILL for the length of a run (playwright.config.ts); without it
  // this address is a 404 and the count below would find the 404's controls
  // instead, which is why the count is asserted rather than only `tooSmall`.
  test("the 500's own controls are at least 44 x 44", async ({ page }) => {
    await page.goto(ERROR_IN_A_HOLE);
    await expect(page.locator(".er-head")).toBeVisible();

    const targets = await measure(page, "main");

    // Two: TRY AGAIN and RETURN TO ROOT. The panel is a log, not a control, and
    // the two notes under it are prose.
    expect(targets.length, "the 500 drew a different number of controls").toBe(2);
    expect(tooSmall(targets), report(targets)).toEqual([]);
  });
});
