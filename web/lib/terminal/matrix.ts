import { SCRAMBLE_GLYPHS, mix } from "../scramble.ts";

import type { Line } from "./session.ts";

export const RAIN_ROWS = 6;
export const RAIN_COLUMNS = 46;

/** The sheet leaves roughly every fourth cell empty. */
const FILLED_PERCENT = 72;

export function rainRow(seed: number, row: number): Line {
  let text = "";
  for (let column = 0; column < RAIN_COLUMNS; column++) {
    const filled = mix(seed, column, row) % 100 < FILLED_PERCENT;
    text += filled ? SCRAMBLE_GLYPHS[mix(seed + 1, column, row) % SCRAMBLE_GLYPHS.length] : " ";
  }
  return { text, tone: row % 2 === 0 ? "rain" : "rain-dim" };
}
