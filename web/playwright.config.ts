/**
 * The rig the build plan asks for before H1, and the window three measurements
 * from stage G have been waiting in (#236).
 *
 * IT RUNS AGAINST A PRODUCTION BUILD, not against `next dev`, and that is the
 * one decision in this file worth arguing. `next dev` hydrates again since
 * #235, so it would work — but `cacheComponents: true` keeps up to three routes
 * mounted and merely hidden, and that behaviour is a production one. Measuring
 * the `<Activity>` question against a development server would measure a
 * different program. The cost is a build in front of the run, which is why
 * reuseExistingServer is on locally.
 *
 * ONE BROWSER. Chromium only, and the reason is that nothing here asks a
 * question a second engine would answer differently: touch targets, a dialog,
 * and a media query. I2 is where a second engine earns its place — the build
 * plan names Firefox there explicitly, because `animation-timeline: view()` is
 * the thing it does not support — and that is the phase that should pay for it.
 *
 * THE POINTER IS ITS OWN DIMENSION, not a consequence of the width. CLAUDE.md
 * is explicit: the 44px rule and the read-only terminal hang on
 * `pointer: coarse`, not on the viewport. A narrow desktop window is not a
 * phone, and a rig that conflated the two would report a pass for a rule it
 * never evaluated. The `coarse` project is therefore separate and only runs the
 * specs whose name says they need it.
 */
import { defineConfig, devices } from "@playwright/test";

import { WIDTHS, heightFor } from "./e2e/widths";

const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://127.0.0.1:${String(PORT)}`;

const ONE_WIDTH_PER_LAYOUT = new Set<number>([1440, 390]);

export default defineConfig({
  testDir: "./e2e",
  // The sheets and the app are both local; a slow assertion here is a broken
  // one, not a busy one.
  timeout: 30_000,
  expect: { timeout: 5_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["github"], ["list"]] : [["list"]],

  use: {
    baseURL: BASE_URL,
    trace: "retain-on-failure",
  },

  projects: [
    // The width sweep. Every spec that is not width-specific runs at all of them.
    ...WIDTHS.map((width) => ({
      name: `w${String(width)}`,
      // Three suffixes are excluded, and the reason differs for each. `.coarse`
      // needs a pointer these projects do not have. `.sweep` and `.sheet` set
      // their own viewport — the sweep because sizing the window IS the test,
      // the sheet because it drives the three widths a drawing exists at. Run
      // by a width project they would each do their work once per width and
      // ignore the width they were given.
      testIgnore: /\.(coarse|sheet|sweep)\.spec\.ts$/,
      ...(ONE_WIDTH_PER_LAYOUT.has(width) ? {} : { grepInvert: /@one-width-per-layout/ }),
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width, height: heightFor(width) },
        hasTouch: false,
      },
    })),

    // H1b. Two projects that own their own viewport, and therefore run once
    // rather than once per width.
    //
    // `sheet` compares the built page with the measurements the design handoff
    // draws, at the three widths a drawing exists for. `sweep` asks the
    // question no drawing can answer: between those widths, does the layout
    // change anywhere other than at the four declared switches.
    {
      name: "sheet",
      testMatch: /\.sheet\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"], hasTouch: false },
    },
    {
      name: "sweep",
      testMatch: /\.sweep\.spec\.ts$/,
      use: { ...devices["Desktop Chrome"], hasTouch: false },
    },

    // The coarse pointer, at the one width where the mobile chrome exists.
    // 390 rather than 719 because it is the narrower of the two and every
    // target that fits here fits there.
    {
      name: "coarse-390",
      testMatch: /\.coarse\.spec\.ts$/,
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 390, height: heightFor(390) },
        hasTouch: true,
        isMobile: true,
      },
    },
  ],

  webServer: {
    command: `npm run build && npm run start -- --port ${String(PORT)}`,
    url: `${BASE_URL}/healthz`,
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
    stdout: "ignore",
    stderr: "pipe",
    // H2b OPENS THE GALLERY TO THE RIG, and the reason is a hole this phase
    // walked into. The operation grid has four kinds of cell and a notch that
    // opens an incident; production has answered `incidents: []` and a window
    // that is mostly `nodata` every day the page has existed, and this rig runs
    // a production build with no api at all. So every rule about what a
    // measured cell looks like was unassertable on the page that carries it —
    // the first draft of `case-study.ops.spec.ts` had four tests that passed by
    // finding nothing to check.
    //
    // The gallery is where those states exist, because G7 built it to render
    // every component in every state without an api. `gallery.ops.spec.ts` is
    // the first spec to use it, and it is what makes "the notch works" a test
    // rather than a screenshot.
    //
    // NOT A SECURITY DECISION and lib/gallery/visibility.ts says so in its own
    // words: the flag is off unless someone sets it, compose.yaml never does,
    // and anyone who can set an environment variable on the host already owns
    // the container. This sets it for a server that exists for the length of a
    // test run.
    // H13 OPENS THE ERROR DRILL, and it is the same kind of door for the same
    // kind of reason. The 500 cannot be reached by asking for it: a page only
    // renders app/[lang]/error.tsx when something throws, and nothing on this
    // site throws on purpose. app/[lang]/error-drill/[mode] does, behind
    // lib/errors/drill.ts, and this is the server that may open it.
    //
    // ONE FLAG, TWO SHAPES. The mode is the route rather than the value,
    // because this object can hold one value per run and the phase needs both
    // failures in one: `/error-drill/render` throws before the first byte
    // (500, Next's error document) and `/error-drill/stream` throws in a Suspense
    // hole the way every real page on this site would (200, page inside the
    // chrome).
    env: { DEV_GALLERY: "1", DEV_ERROR_DRILL: "1" },
  },
});
