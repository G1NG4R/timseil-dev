// What a key does to the line being typed: earlier commands and completion.
// Pure, and part of the half the browser fetches on focus. ADR 0086, addendum.

import type { Command } from "./session.ts";

export const HISTORY_MAX = 50;

export interface History {
  readonly entries: readonly string[];
  /** `entries.length` is the line below the newest entry: the draft. */
  readonly at: number;
  readonly draft: string;
}

export const EMPTY_HISTORY: History = { entries: [], at: 0, draft: "" };

export function remember(history: History, raw: string): History {
  const repeated = raw === history.entries.at(-1);
  const entries =
    raw.trim() === "" || repeated ? history.entries : [...history.entries, raw].slice(-HISTORY_MAX);
  return { entries, at: entries.length, draft: "" };
}

/** The history one step older or newer, or `null` where it ends. */
export function step(history: History, by: -1 | 1, value: string): History | null {
  const at = history.at + by;
  if (at < 0 || at > history.entries.length) return null;
  return { ...history, at, draft: history.at === history.entries.length ? value : history.draft };
}

export function lineAt(history: History): string {
  return history.entries[history.at] ?? history.draft;
}

export interface Completion {
  readonly value: string;
  /** Filled when the word fits several commands and cannot grow any further. */
  readonly choices: readonly string[];
}

/** `null` when there is nothing to add, so that Tab keeps its own meaning. */
export function complete(commands: readonly Command[], raw: string): Completion | null {
  const typed = raw.trimStart().toLowerCase();
  if (typed === "" || /\s/.test(typed)) return null;

  // `matrix` stays what `help` says it is: undocumented.
  const names = commands
    .filter(({ name, effect }) => effect !== "matrix" && name.startsWith(typed))
    .map(({ name }) => name);
  if (names.length === 0) return null;

  let shared = names[0];
  while (!names.every((name) => name.startsWith(shared))) shared = shared.slice(0, -1);

  if (shared !== typed) return { value: shared, choices: [] };
  return names.length === 1 ? null : { value: shared, choices: names };
}
