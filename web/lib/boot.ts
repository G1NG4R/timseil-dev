// The boot sequence's one script, its stages, and the headline's decode frame.
//
// Same rules as lib/theme.ts: nothing from `next/*`, no DOM at import time, so
// `node --test` can run the snippet itself. ADR 0084.

import { LOCALES } from "./i18n/routes.ts";
import { SCRAMBLE_GLYPHS, mix } from "./scramble.ts";

/** In sessionStorage. Invariant 9 counts localStorage keys and is untouched. */
export const BOOT_KEY = "ts.boot";

/** In order. Each reads its start from `--boot-<stage>` in tokens.css. */
export const BOOT_STAGES = ["frame", "lines", "headline", "rows", "graph"] as const;

/** Whatever a visitor does first ends the sequence. */
export const BOOT_ABORTS = ["pointerdown", "click", "keydown", "wheel", "touchmove", "scroll"] as const;

const HOME = `^/(?:(?:${LOCALES.join("|")})/?)?$`;

/**
 * Runs in the head, before the first paint: an element that is hidden after it
 * was painted once is a flash, not a sequence.
 *
 * `data-boot` on <html> is the only thing that hides anything, and only this
 * script sets it. No JavaScript, blocked storage, reduced motion, a second visit
 * and every other page all come out the same way: the attribute is never there.
 *
 * The timers start in the first animation frame because that is where the
 * stylesheet is guaranteed to have arrived, and the marks live in it. A mark
 * that cannot be read ends the sequence instead of leaving the page hidden.
 */
export const BOOT_SNIPPET =
  `(function(){try{var h=document.documentElement,s=sessionStorage,k=${JSON.stringify(BOOT_KEY)},` +
  `v=${JSON.stringify(BOOT_ABORTS)},t=[];` +
  `if(!new RegExp(${JSON.stringify(HOME)}).test(location.pathname)` +
  `||matchMedia("(prefers-reduced-motion: reduce)").matches||s.getItem(k))return;` +
  `s.setItem(k,"1");` +
  `var end=function(){t.forEach(clearTimeout);` +
  `v.forEach(function(e){removeEventListener(e,end,true)});delete h.dataset.boot};` +
  `h.dataset.boot="";v.forEach(function(e){addEventListener(e,end,{capture:true,passive:true})});` +
  `requestAnimationFrame(function(){if(!("boot" in h.dataset))return;try{var c=getComputedStyle(h),` +
  `at=function(n,f){var r=c.getPropertyValue("--boot-"+n).trim(),` +
  `m=parseFloat(r)*(/ms$/.test(r)?1:1000);if(!(m>=0))throw n;t.push(setTimeout(f,m))};` +
  `${JSON.stringify(BOOT_STAGES)}.forEach(function(n){at(n,function(){h.dataset.boot+=" "+n})});` +
  `at("rest",end)}catch(e){end()}})}catch(e){}})();`;

/** Glyphs a character goes through before it locks. */
export const DECODE_PASSES = 3;

export interface DecodeFrame {
  /** Characters that have locked, counted from the left. */
  locked: number;
  /** The glyphs right of them. Characters that have not started are absent. */
  tail: string;
}

/**
 * The headline at `elapsed`, decoding from the left. Every character shows
 * DECODE_PASSES glyphs of `step` milliseconds, and the starts are spread so that
 * the last one locks exactly at `duration`.
 */
export function decodeFrame(text: string, elapsed: number, duration: number, step: number): DecodeFrame {
  const run = Math.min(duration, step * DECODE_PASSES);
  const spread = text.length > 1 ? (duration - run) / (text.length - 1) : 0;

  let locked = 0;
  let tail = "";
  for (let i = 0; i < text.length; i++) {
    const age = elapsed - i * spread;
    if (elapsed >= duration || age >= run) {
      locked = i + 1;
      continue;
    }
    if (age < 0) break;
    tail +=
      text[i] === " " ? " " : SCRAMBLE_GLYPHS[mix(1, i, Math.floor(age / step)) % SCRAMBLE_GLYPHS.length];
  }
  return { locked, tail };
}

/** Cuts one frame into the lines the real headline was wrapped into. `starts`
 *  holds the index of each line's first character. */
export function decodeLines(
  text: string,
  starts: readonly number[],
  frame: DecodeFrame,
): { settled: string; tail: string }[] {
  return starts.map((from, line) => {
    const to = starts[line + 1] ?? text.length;
    const tailEnd = frame.locked + frame.tail.length;
    return {
      settled: text.slice(from, Math.max(from, Math.min(to, frame.locked))),
      tail: frame.tail.slice(
        Math.max(0, from - frame.locked),
        Math.max(0, Math.min(to, tailEnd) - frame.locked),
      ),
    };
  });
}
