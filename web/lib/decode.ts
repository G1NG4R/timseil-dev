// The headline's decode frame, apart from the boot snippet: the browser runs this
// half, and the snippet's text already stands in the document.

import { SCRAMBLE_GLYPHS, mix } from "./scramble.ts";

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
