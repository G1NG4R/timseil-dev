import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";

import { BOOT_ABORTS, BOOT_KEY, BOOT_SNIPPET, BOOT_STAGES } from "./boot.ts";
import { DECODE_PASSES, decodeFrame, decodeLines } from "./decode.ts";

const TOKENS = readFileSync(new URL("../styles/tokens.css", import.meta.url), "utf8");

const MARKS: Record<string, string> = Object.fromEntries(
  [...TOKENS.matchAll(/(--boot-[a-z]+):\s*([^;]+);/g)].map((match) => [match[1], match[2]]),
);

interface Options {
  path?: string;
  reduced?: boolean;
  storage?: "empty" | "seen" | "throws" | "full";
  marks?: Record<string, string>;
}

/** Runs the string the browser gets, against a clock the test moves by hand. */
function boot({ path = "/", reduced = false, storage = "empty", marks = MARKS }: Options = {}) {
  const dataset: { boot?: string } = {};
  const stored = new Map<string, string>(storage === "seen" ? [[BOOT_KEY, "1"]] : []);
  const listeners = new Map<string, () => void>();
  const timers = new Map<number, { at: number; run: () => void }>();
  const frames: (() => void)[] = [];
  let id = 0;

  const context = {
    location: { pathname: path },
    document: { documentElement: { dataset } },
    matchMedia: () => ({ matches: reduced }),
    getComputedStyle: () => ({ getPropertyValue: (name: string) => marks[name] ?? "" }),
    requestAnimationFrame: (run: () => void) => frames.push(run),
    setTimeout: (run: () => void, at: number) => {
      timers.set((id += 1), { at, run });
      return id;
    },
    clearTimeout: (timer: number) => timers.delete(timer),
    addEventListener: (type: string, run: () => void) => listeners.set(type, run),
    removeEventListener: (type: string) => listeners.delete(type),
  };
  Object.defineProperty(context, "sessionStorage", {
    get: () => {
      if (storage === "throws") throw new Error("SecurityError");
      return {
        getItem: (key: string) => stored.get(key) ?? null,
        setItem: (key: string, value: string) => {
          if (storage === "full") throw new Error("QuotaExceededError");
          stored.set(key, value);
        },
      };
    },
  });
  runInNewContext(BOOT_SNIPPET, context);

  return {
    dataset,
    stored,
    listeners,
    timers,
    frame: () => {
      for (const run of frames.splice(0)) run();
    },
    until: (ms: number) => {
      for (const [key, timer] of [...timers].sort((a, b) => a[1].at - b[1].at)) {
        if (timer.at > ms || !timers.has(key)) continue;
        timers.delete(key);
        timer.run();
      }
    },
  };
}

void test("the first visit runs every stage in order and then lets go", () => {
  const page = boot();
  assert.equal(page.dataset.boot, "");
  assert.equal(page.stored.get(BOOT_KEY), "1");

  page.frame();
  page.until(79);
  assert.equal(page.dataset.boot, "");
  page.until(80);
  assert.equal(page.dataset.boot, " frame");
  page.until(1200);
  assert.equal(page.dataset.boot, BOOT_STAGES.map((stage) => ` ${stage}`).join(""));
  page.until(2400);
  assert.equal("boot" in page.dataset, false);
  assert.equal(page.listeners.size, 0);
});

void test("tokens.css carries a mark for every stage, in the order of the list", () => {
  const at = [...BOOT_STAGES, "rest"].map((stage) => Number.parseFloat(MARKS[`--boot-${stage}`] ?? ""));
  assert.ok(at.every((ms) => ms > 0), at.join());
  assert.deepEqual(at, [...at].sort((a, b) => a - b));
});

void test("a mark the build minified to seconds is the same mark", () => {
  const seconds = Object.fromEntries(
    Object.entries(MARKS).map(([name, value]) => [name, `${String(Number.parseFloat(value) / 1000)}s`]),
  );
  const page = boot({ marks: seconds });
  page.frame();
  assert.deepEqual(
    [...page.timers.values()].map((timer) => Math.round(timer.at)),
    [80, 340, 640, 1040, 1200, 2400],
  );
});

for (const [name, options] of [
  ["a second visit", { storage: "seen" }],
  ["blocked storage", { storage: "throws" }],
  ["full storage", { storage: "full" }],
  ["reduced motion", { reduced: true }],
  ["another page", { path: "/work" }],
  ["another page in German", { path: "/de/work" }],
  ["a page whose name starts like a locale", { path: "/dev" }],
] as [string, Options][]) {
  void test(`${name} never hides anything`, () => {
    const page = boot(options);
    page.frame();
    assert.equal("boot" in page.dataset, false);
    assert.equal(page.timers.size, 0);
    assert.equal(page.listeners.size, 0);
  });
}

void test("the homepage is the homepage in every language", () => {
  for (const path of ["/", "/de", "/de/", "/fr"]) assert.equal(boot({ path }).dataset.boot, "", path);
});

void test("every abort jumps to the end, before and after the first frame", () => {
  for (const type of BOOT_ABORTS) {
    const page = boot();
    page.frame();
    page.until(700);
    page.listeners.get(type)?.();
    assert.equal("boot" in page.dataset, false, type);
    assert.equal(page.timers.size, 0, type);

    const early = boot();
    early.listeners.get(type)?.();
    early.frame();
    assert.equal(early.timers.size, 0, `${type} before the first frame`);
  }
});

void test("a missing mark shows the page instead of leaving it hidden", () => {
  const page = boot({ marks: { ...MARKS, "--boot-rows": "" } });
  page.frame();
  assert.equal("boot" in page.dataset, false);
  assert.equal(page.timers.size, 0);
});

const TEXT = "I build the systems behind the screen.";

void test("the decode starts with one glyph and ends as the sentence", () => {
  const first = decodeFrame(TEXT, 0, 540, 40);
  assert.equal(first.locked, 0);
  assert.equal(first.tail.length, 1);
  assert.deepEqual(decodeFrame(TEXT, 540, 540, 40), { locked: TEXT.length, tail: "" });
  assert.deepEqual(decodeFrame("", 10, 540, 40), { locked: 0, tail: "" });
});

void test("it locks from the left and never goes back", () => {
  let before = 0;
  for (let ms = 0; ms <= 540; ms += 5) {
    const { locked, tail } = decodeFrame(TEXT, ms, 540, 40);
    assert.ok(locked >= before, `${String(ms)}ms`);
    assert.ok(locked + tail.length <= TEXT.length);
    before = locked;
  }
});

void test("each character goes through its passes and then locks", () => {
  const seen = new Set<string>();
  for (let ms = 0; ms < 40 * DECODE_PASSES; ms += 40) seen.add(decodeFrame("I am", ms, 540, 40).tail[0]);
  assert.equal(seen.size, DECODE_PASSES);
  assert.equal(decodeFrame("I am", 40 * DECODE_PASSES, 540, 40).locked, 1);
});

void test("a frame is cut where the browser wrapped the sentence", () => {
  const starts = [0, 12];
  for (let ms = 0; ms <= 540; ms += 7) {
    const frame = decodeFrame(TEXT, ms, 540, 40);
    const lines = decodeLines(TEXT, starts, frame);
    assert.equal(lines.map((line) => line.settled).join(""), TEXT.slice(0, frame.locked));
    assert.equal(lines.map((line) => line.tail).join(""), frame.tail);
    assert.ok(lines[0].settled.length + lines[0].tail.length <= 12);
  }
});
