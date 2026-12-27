// The running session: the buffer and the rain's clock. The browser fetches this
// file when the terminal is first focused, not with the page (ADR 0050, addendum
// of 27.12.2026).

import { parseMs } from "../scramble.ts";

import { RAIN_ROWS, rainRow } from "./matrix.ts";
import {
  type BufferLine,
  type Command,
  EMPTY_BUFFER,
  type Line,
  append,
  clear,
  echo,
  register,
  resolve,
} from "./session.ts";

export interface Engine {
  submit(commands: readonly Command[], raw: string): void;
  /** Ends the rain by hand. Does nothing while none is falling. */
  interrupt(): void;
  /** Ends the rain without a word, for the page that goes away. */
  stop(): boolean;
}

/** The token's step between two rows, or `null` when nothing should move. */
function rainStep(): number | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return parseMs(getComputedStyle(document.documentElement).getPropertyValue("--d-row"));
}

export function createEngine(
  show: (lines: readonly BufferLine[]) => void,
  stepOf: () => number | null = rainStep,
): Engine {
  let buffer = EMPTY_BUFFER;
  let rain: ReturnType<typeof setInterval> | null = null;

  const set = (next: typeof buffer) => {
    buffer = next;
    show(buffer.lines);
  };

  const print = (lines: readonly Line[]) => {
    set(append(buffer, lines));
  };

  const stop = (): boolean => {
    if (rain === null) return false;
    clearInterval(rain);
    rain = null;
    return true;
  };

  const startRain = (ending: readonly Line[]) => {
    const seed = Math.floor(performance.now());
    const step = stepOf();
    if (step === null) {
      print([...Array.from({ length: RAIN_ROWS }, (_, row) => rainRow(seed, row)), ...ending]);
      return;
    }

    let row = 0;
    rain = setInterval(() => {
      if (row < RAIN_ROWS) {
        print([rainRow(seed, row)]);
        row += 1;
        return;
      }
      stop();
      print(ending);
    }, step);
  };

  return {
    submit(commands, raw) {
      stop();
      const command = resolve(register(commands), raw);
      if (command?.effect === "clear") {
        set(clear(buffer, command.lines));
        return;
      }

      print([echo(raw), ...(command?.effect === "print" ? command.lines : [])]);
      if (command?.effect === "matrix") startRain(command.lines);
    },
    interrupt() {
      if (stop()) print([{ text: "^C", tone: "dim" }]);
    },
    stop,
  };
}
