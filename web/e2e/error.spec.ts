/**
 * The 500, and the two answers it has.
 *
 * THIS FILE DELIBERATELY DOES NOT COPY notfound.spec.ts. That spec reads
 * `response.text()` — the bytes on the wire — because H10 shipped three 404s
 * that existed only after hydration and a DOM assertion could not tell them
 * apart from a working page. The same assertion here would be asking the
 * framework for something it does not offer: React's server renderer has no
 * error boundaries at all (`getDerivedStateFromError` appears zero times in
 * react-dom-server.node.production.js, and Next's own boundary is a class
 * component built on it). The designed 500 can never be in the bytes.
 *
 * So the bytes are still read — to pin that fact, not to hope it changed.
 *
 * AND THE STATUS IS ASSERTED ON BOTH ADDRESSES, because the phase's finding is
 * that they differ. Under Cache Components a real page streams a shell first,
 * so a failure inside it arrives after the headers and the response stays 200.
 * A drill with only the tidy answer would have proved half of this.
 */
import AxeBuilder from "@axe-core/playwright";
import { type Page, expect, test } from "@playwright/test";

import { ERROR_WORDS } from "../lib/errors/words";
import { ERROR_WORDS_DE } from "../lib/errors/words.de";

import { THEME_KEY } from "../lib/theme";

import { TAGS, carriedRules } from "./axe";
import { ERROR_BEFORE_FIRST_BYTE, ERROR_IN_A_HOLE, ERROR_IN_THE_ROOT } from "./widths";

/** The same drill, one language segment over. Built from the constant rather
 *  than typed again, so the drill's path stays in one place. */
const GERMAN_HOLE = `/de${ERROR_IN_A_HOLE}`;
const FRENCH_HOLE = `/fr${ERROR_IN_A_HOLE}`;

test("a failure before the first byte answers 500", async ({ page }) => {
  const response = await page.goto(ERROR_BEFORE_FIRST_BYTE);

  expect(response?.status()).toBe(500);
});

// THE BROKEN CASE. Up to 16.3.8 this answer was 21 characters of plain text and
// no page at all. Since 16.4 it is Next's `__next_error__` document, which
// hydrates into the designed page. What has to hold either way: the designed
// page is not in the bytes, and neither is the error's own message.
test("its bytes are Next's error document, with nothing of the failure in them", async ({ page }) => {
  const response = await page.goto(ERROR_BEFORE_FIRST_BYTE);
  const body = await (response?.text() ?? Promise.resolve(""));

  expect(body).toContain('id="__next_error__"');
  expect(body).not.toContain("RENDER FAILED");
  expect(body).not.toContain("deliberate failure");
});

test("and the browser still draws the designed 500 inside the real chrome", async ({ page }) => {
  await page.goto(ERROR_BEFORE_FIRST_BYTE);

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();
});

// The shape every real page on this site has, because every real page reads its
// data inside a Suspense boundary. This is the one a visitor actually meets.
test("a failure inside a streamed hole answers 200, and that is not a defect", async ({ page }) => {
  const response = await page.goto(ERROR_IN_A_HOLE);

  expect(response?.status()).toBe(200);
});

test("the designed page is never in the bytes, and the chrome always is", async ({ page }) => {
  const response = await page.goto(ERROR_IN_A_HOLE);
  const body = await (response?.text() ?? Promise.resolve(""));

  // Fizz cannot render the boundary. ADR 0078.
  expect(body).not.toContain("RENDER FAILED");

  // But the shell had already been sent, so the real document survived — this
  // is NOT Next's `<html id="__next_error__">` fallback.
  expect(body).not.toContain('id="__next_error__"');
  expect(body).toContain("<header");
  expect(body).toContain("<footer");
});

test("the 500 renders inside the real chrome", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
  await expect(page.locator("header")).toBeVisible();
  await expect(page.locator("footer")).toBeVisible();

  // ADR 0044's objection, answered. The 404 hand-copies this row because it
  // renders outside every layout (#358); this page inherits the real footer.
  await expect(page.locator('footer a[href$="/privacy"]')).toHaveCount(1);
  await expect(page.locator('footer a[href$="/imprint"]')).toHaveCount(1);
});

// STATE.05: "Rot nur hier — pro Seite ein Alert-Moment." Unlike the 404, where
// the sheet makes red the theme of the page, this page spends it once.
test("it spends exactly one alert moment", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  await expect(page.locator('[data-tone="alert"]')).toHaveCount(1);
});

// The number this page would most easily have invented. "500" is what an error
// page wants to say; here the response was 200 and the panel says so, because
// it reads PerformanceNavigationTiming rather than declaring anything.
test("the panel prints the status it measured, not the one it wanted", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  const lines = page.locator('[data-tone="alert"] .st-log > li');
  await expect(lines.nth(0)).toHaveText("web: 200 render failed");
  await expect(lines.nth(1)).toHaveText("last good measurement: — NO DATA");
});

test("the digest is a real identifier, not a placeholder", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  const digest = page.locator('[data-tone="alert"] .st-log > li').last();
  await expect(digest).toHaveText(/^digest: \d+(@E\d+)?$/);
  await expect(digest).not.toHaveText(/NO DATA/);
});

// The first test of a retry in this repository. `retry()` is a real second
// attempt — it refetches — so the proof is a new request, not a redrawn page.
test("try again makes a second attempt that fails the same way", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  const refetched = page.waitForRequest((request) => request.url().includes("/error-drill/stream"));
  await page.getByRole("button", { name: "TRY AGAIN" }).click();
  await refetched;

  // The drill still throws, so the boundary comes back — which is the honest
  // outcome and the reason #231 stays open: the count did not survive either.
  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
});

test("the way out goes home", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);

  await page.getByRole("link", { name: "RETURN TO ROOT" }).click();
  await expect(page).toHaveURL(/\/$/);
});

// THE CARRIED LIST APPLIES HERE TOO, and finding that out is what moved it into
// e2e/axe.ts. This page inherits the real footer, so it inherits the footer's
// own open findings: the seven theme swatches are 11 px to a mouse (#257) and the
// legal links are 9.5 px high (#529), both under one carried rule with a date.
// What the run proved is that the 500 adds nothing of its own — every node axe
// flagged at 1024 was in the footer, none was on this page.
test("the 500 has no accessibility violations of its own", async ({ page }) => {
  await page.goto(ERROR_IN_A_HOLE);
  await expect(page.locator(".er-head")).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const violations = results.violations.filter((v) => !carriedRules.has(v.id));

  const report = violations
    .map(
      (v) =>
        `    ${v.id} (${v.impact ?? "no impact stated"}) — ${v.help}\n` +
        v.nodes.map((n) => `        ${n.target.join(" ")}`).join("\n"),
    )
    .join("\n");

  expect(violations, `\n${report}\n`).toEqual([]);
});

// ─────────────────────────────────────────────────────────────────────────────
// U8a · the page that has to resolve its own language

// THE LAST BLOCK OF ENGLISH PROSE INSIDE A GERMAN DOCUMENT, closed. This page
// cannot be handed its words — Next renders it with `error` and `retry` and
// nothing else — so it reads a bundle, and the `<section>` carries the result
// of that read. Here the read succeeds, so there is no attribute at all: the
// absence IS the assertion, exactly as it is for `<main>` in de.spec.ts.
test("the German 500 is German, and corrects nothing", async ({ page }) => {
  await page.goto(GERMAN_HOLE);

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
  await expect(page.locator(".er")).not.toHaveAttribute("lang", /./);

  await expect(page.locator(".er-lede")).toHaveText(ERROR_WORDS_DE.lede);
  await expect(page.getByRole("button", { name: ERROR_WORDS_DE.retry })).toBeVisible();
  await expect(page.getByRole("link", { name: ERROR_WORDS_DE.home })).toBeVisible();
});

// AND THE PANEL INSIDE IT STAYS ENGLISH, which is ADR 0083's second decision
// rather than an untranslated string: an error panel is a log, and a log is the
// machine's voice. The line is the same one the English test above reads.
test("the German 500 keeps the machine's voice in English", async ({ page }) => {
  await page.goto(GERMAN_HOLE);

  await expect(page.locator('[data-tone="alert"] ul.st-log')).toHaveAttribute("lang", "en");

  const lines = page.locator('[data-tone="alert"] .st-log > li');
  await expect(lines.nth(0)).toHaveText("web: 200 render failed");
  await expect(lines.nth(1)).toHaveText("last good measurement: — NO DATA");
});

// THE BROKEN CASE, ON A ROUTE THAT EXISTS. French is empty on purpose, so this
// page serves English sentences inside `<html lang="fr">` — and the one line
// this phase added is what keeps that honest. It goes red the day the bundle
// answers `fr` without anybody having written French.
test("the French 500 is English and the block says so", async ({ page }) => {
  await page.goto(FRENCH_HOLE);

  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.locator(".er")).toHaveAttribute("lang", "en");

  await expect(page.locator(".er-lede")).toHaveText(ERROR_WORDS.lede);
  await expect(page.getByRole("button", { name: ERROR_WORDS.retry })).toBeVisible();
});

// THE BROKEN CASE OF THE BROKEN PAGE. error.tsx fetches its body when something
// fails, so that request can fail as well. global-error carries the same body
// statically, and this holds it to that.
test("the 500 still arrives when its own code does not", async ({ page }) => {
  const document = await (await page.request.get(ERROR_IN_A_HOLE)).text();
  await page.route("**/_next/static/chunks/*.js", (route) => {
    const file = new URL(route.request().url()).pathname;
    return document.includes(file) ? route.continue() : route.abort();
  });

  await page.goto(ERROR_IN_A_HOLE);

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
  await expect(page.locator(".er-lede")).toHaveText(ERROR_WORDS.rootLede);
  await expect(page.getByRole("button", { name: "TRY AGAIN" })).toBeVisible();
});

// ─────────────────────────────────────────────────────────────────────────────
// H13b · the failure no `error.tsx` can catch

/** Puts a value in the visitor's storage before the first byte arrives. */
async function storing(page: Page, value: string): Promise<void> {
  await page.addInitScript(
    ([key, stored]) => {
      localStorage.setItem(key, stored);
    },
    [THEME_KEY, value] as const,
  );
}

test("a root layout that throws answers 500, and the page is not in the bytes", async ({ page }) => {
  const response = await page.goto(ERROR_IN_THE_ROOT);
  const body = await (response?.text() ?? Promise.resolve(""));

  expect(response?.status()).toBe(500);
  expect(body).toContain('id="__next_error__"');
  expect(body).not.toContain("RENDER FAILED");
  expect(body).not.toContain("deliberate failure");
});

// The chrome is the part that broke, so it is not drawn again — and the lede
// says so rather than repeating the in-chrome sentence that "everything around
// it is intact".
test("global-error draws the 500 without the chrome, and says why", async ({ page }) => {
  await page.goto(ERROR_IN_THE_ROOT);

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
  await expect(page.locator(".er-lede")).toHaveText(ERROR_WORDS.rootLede);
  await expect(page.locator("header")).toHaveCount(0);
  await expect(page.locator("footer")).toHaveCount(0);
  await expect(page).toHaveTitle("500 — render failed");
});

test("the root 500 spends one alert moment and prints what it measured", async ({ page }) => {
  await page.goto(ERROR_IN_THE_ROOT);

  await expect(page.locator('[data-tone="alert"]')).toHaveCount(1);

  const lines = page.locator('[data-tone="alert"] .st-log > li');
  await expect(lines.nth(0)).toHaveText("web: 500 render failed");
  await expect(lines.last()).toHaveText(/^digest: \d+(@E\d+)?$/);
});

// THE THEME HAS TO BE CARRIED BY HAND. ThemeScript is not in this document and
// would not run if it were; global-error reads `ts.theme` itself.
test("the visitor's palette survives the root failure", async ({ page }) => {
  await storing(page, "latte");
  await page.goto(ERROR_IN_THE_ROOT);
  await expect(page.locator(".er-head")).toBeVisible();

  await expect(page.locator("html")).toHaveAttribute("data-theme", "latte");
});

// THE BROKEN CASE: a value nobody shipped. It must land on Terminal Noir — no
// attribute — exactly as THEME_SNIPPET does, not be written through.
test("a palette the visitor invented lands on Terminal Noir", async ({ page }) => {
  await storing(page, "solarized");
  await page.goto(ERROR_IN_THE_ROOT);
  await expect(page.locator(".er-head")).toBeVisible();

  await expect(page.locator("html")).not.toHaveAttribute("data-theme", /./);
});

test("try again in the root makes a second attempt", async ({ page }) => {
  await page.goto(ERROR_IN_THE_ROOT);
  await expect(page.locator(".er-head")).toBeVisible();

  const refetched = page.waitForRequest((request) => request.url().includes(ERROR_IN_THE_ROOT));
  await page.getByRole("button", { name: "TRY AGAIN" }).click();
  await refetched;

  await expect(page.locator(".er-head")).toHaveText("RENDER FAILED");
});

test("the drill's other modes are not failures", async ({ page }) => {
  for (const mode of ["closed", "no-such-mode"]) {
    const response = await page.goto(`/drill/${mode}`);
    expect(response?.status(), mode).toBe(404);
  }
});

test("the root 500 has no accessibility violations", async ({ page }) => {
  await page.goto(ERROR_IN_THE_ROOT);
  await expect(page.locator(".er-head")).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  const report = results.violations
    .map((v) => `    ${v.id} (${v.impact ?? "no impact stated"}) — ${v.help}`)
    .join("\n");

  expect(results.violations, `\n${report}\n`).toEqual([]);
});
