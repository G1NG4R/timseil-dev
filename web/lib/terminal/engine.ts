// The running session: the buffer and the rain's clock. The browser fetches this
// file when the terminal is first focused, not with the page (ADR 0050, addendum
// of 27.12.2026).

import { parseMs } from "../scramble.ts";

import { type Completion, EMPTY_HISTORY, complete, lineAt, remember, step } from "./keys.ts";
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

export interface View {
  readonly lines: readonly BufferLine[];
  /** What the live region says, and which announcement it is: the same answer
   *  twice is two announcements, and only a new element is read again. */
  readonly said: string;
  readonly turn: number;
}

/** The part of a keyboard event the terminal reads. */
export interface Keystroke {
  readonly key: string;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly metaKey: boolean;
  readonly shiftKey: boolean;
  preventDefault(): void;
}

/**
 * The longest answer that is read out whole. `help` has eleven lines, and it is
 * the one answer that must not be summarised for somebody who cannot see it.
 */
export const SPOKEN_MAX = 12;

export function spoken(name: string, lines: readonly Line[]): string {
  if (lines.length > SPOKEN_MAX) return `${name}: ${String(lines.length)} lines, printed above the input`;
  return lines.map(({ text }) => text.trim().replace(/\s+/g, " ")).join(". ");
}

export interface Engine {
  submit(commands: readonly Command[], raw: string): void;
  /** Handles one key and returns the new input line, or `null` to leave it. */
  key(stroke: Keystroke, commands: readonly Command[], value: string): string | null;
  /** Ends the rain without a word, for the page that goes away. */
  stop(): boolean;
}

/** The token's step between two rows, or `null` when nothing should move. */
function rainStep(): number | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return parseMs(getComputedStyle(document.documentElement).getPropertyValue("--d-row"));
}

export function createEngine(
  show: (view: View) => void,
  stepOf: () => number | null = rainStep,
): Engine {
  let buffer = EMPTY_BUFFER;
  let rain: ReturnType<typeof setInterval> | null = null;
  let history = EMPTY_HISTORY;
  let listed: string | null = null;
  let said = "";
  let turn = 0;

  const set = (next: typeof buffer, say: string) => {
    buffer = next;
    if (say !== "") {
      said = say;
      turn += 1;
    }
    show({ lines: buffer.lines, said, turn });
  };

  const print = (lines: readonly Line[], say = "") => {
    set(append(buffer, lines), say);
  };

  const stop = (): boolean => {
    if (rain === null) return false;
    clearInterval(rain);
    rain = null;
    return true;
  };

  const startRain = (ending: readonly Line[]) => {
    const seed = Math.floor(performance.now());
    const interval = stepOf();
    if (interval === null) {
      print(
        [...Array.from({ length: RAIN_ROWS }, (_, row) => rainRow(seed, row)), ...ending],
        spoken("", ending),
      );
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
      print(ending, spoken("", ending));
    }, interval);
  };

  /** Ends the rain by hand. Silent while none is falling. */
  const interrupt = () => {
    if (stop()) print([{ text: "^C", tone: "dim" }], "interrupted");
  };

  const recall = (stroke: Keystroke, by: -1 | 1, value: string): string | null => {
    const next = step(history, by, value);
    if (next === null) return null;
    stroke.preventDefault();
    history = next;
    return lineAt(history);
  };

  // The second Tab on a list already shown leaves the input, so that no word
  // turns the terminal into a keyboard trap (WCAG 2.1.2).
  const tab = (stroke: Keystroke, commands: readonly Command[], value: string): string | null => {
    const found: Completion | null = value === listed ? null : complete(commands, value);
    if (found === null) return null;
    stroke.preventDefault();

    if (found.choices.length === 0) {
      set(buffer, found.value);
      return found.value;
    }
    stop();
    listed = found.value;
    print([echo(value), { text: found.choices.join("  "), tone: "steel" }], found.choices.join(", "));
    return found.value;
  };

  return {
    submit(commands, raw) {
      stop();
      listed = null;
      history = remember(history, raw);
      const command = resolve(register(commands), raw);
      if (command?.effect === "clear") {
        set(clear(buffer, command.lines), spoken(command.name, command.lines));
        return;
      }

      const answer = command?.effect === "print" ? command.lines : [];
      print([echo(raw), ...answer], spoken(command?.name ?? "", answer));
      if (command?.effect === "matrix") startRain(command.lines);
    },
    key(stroke, commands, value) {
      const { key, ctrlKey, altKey, metaKey, shiftKey } = stroke;
      const plain = !ctrlKey && !altKey && !metaKey && !shiftKey;
      if (key === "Tab" && plain) return tab(stroke, commands, value);

      listed = null;
      if (key === "Escape") interrupt();
      if (key === "ArrowUp" && plain) return recall(stroke, -1, value);
      if (key === "ArrowDown" && plain) return recall(stroke, 1, value);
      if (ctrlKey && !altKey && !metaKey) {
        if (key.toLowerCase() === "c") interrupt();
        if (key.toLowerCase() === "l") {
          stroke.preventDefault();
          stop();
          set(clear(buffer, []), "buffer cleared");
        }
      }
      return null;
    },
    stop,
  };
}
