// What every command prints, built on the server from the same reads the
// sections below the hero draw. The browser gets finished lines and asks for
// nothing. ADR 0086.

import type { SystemList } from "../api/systems.ts";
import { systemRows } from "../api/systems.ts";
import { modules, type Training } from "../api/training.ts";
import { entryNumber, type PostRead } from "../content/posts.ts";
import { resolveMessages } from "../i18n/messages.ts";
import { DEFAULT_LOCALE, localeHref, type Locale } from "../i18n/routes.ts";
import { AUTHOR, SITE_SYSTEM_SLUG } from "../site.ts";
import { MARKS, NO_DATA, SOON, TRACK_MARKS, type TrackState } from "../state/words.ts";

import type { Command, Line, LineTone } from "./session.ts";

export interface TerminalReads {
  readonly training: Training | null;
  readonly systems: SystemList | null;
  readonly posts: PostRead | null;
}

const TRACK_TONES: Record<TrackState, LineTone> = {
  core: "acc",
  applied: "ink",
  learning: "steel",
  queued: "dim",
};

const HELP: readonly (readonly [name: string, what: string])[] = [
  ["help", "this list"],
  ["whoami", "operator profile"],
  ["stack", "tracks and their state"],
  ["projects", "systems and their state"],
  ["work", "systems index"],
  ["blog", "writing log"],
  ["about", "operator file"],
  ["cv", SOON],
  ["contact", "open a channel"],
  ["clear", "empty the buffer"],
];

function columns(rows: readonly (readonly [string, string, LineTone])[]): readonly Line[] {
  const width = Math.max(0, ...rows.map(([left]) => left.length));
  return rows.map(([left, right, tone]) => ({ text: `  ${left.padEnd(width)}  ${right}`, tone }));
}

function noData(source: string): readonly Line[] {
  return [{ text: `  ${source}  ${NO_DATA}`, tone: "dim" }];
}

function stack(body: Training | null, messages: ReturnType<typeof resolveMessages>["messages"]): readonly Line[] {
  const tracks = modules(body, messages).flatMap((module) => module.tracks);
  if (tracks.length === 0) return noData("/api/training");

  return columns(
    tracks.map(({ name, state }) =>
      state === null
        ? ([name, NO_DATA, "dim"] as const)
        : ([name, TRACK_MARKS[state].label, TRACK_TONES[state]] as const),
    ),
  );
}

function projects(body: SystemList | null): readonly Line[] {
  const rows = systemRows(body);
  if (rows.length === 0) return noData("/api/systems");

  return columns(
    rows.map(({ slug, no, name, state }) => [
      `${no}  ${name}`,
      (state === null ? NO_DATA : MARKS[state].label) +
        (slug === SITE_SYSTEM_SLUG ? "  ← you are here" : ""),
      state === "live" ? "acc" : "steel",
    ]),
  );
}

function log(read: PostRead | null): readonly Line[] {
  if (read === null) return noData("content/posts");
  const newest = read.posts.at(0);
  return newest === undefined
    ? [{ text: "  no entry yet", tone: "dim" }]
    : [{ text: `  ${entryNumber(newest)}  ${newest.title}`, tone: "steel" }];
}

/** Also what the frame shows where nothing can be typed. */
export const HELP_LINES: readonly Line[] = [
  ...columns(HELP.map(([name, what]) => [name, what, "steel"])),
  { text: "warn: one command remains undocumented", tone: "amber" },
];

export function terminalCommands(reads: TerminalReads, locale: Locale): readonly Command[] {
  const { messages } = resolveMessages(DEFAULT_LOCALE);

  const route = (path: string, what: string): Line => ({
    text: `→ ${localeHref(locale, path)} — ${what}`,
    tone: "acc",
  });
  const print = (name: string, lines: readonly Line[]): Command => ({ name, effect: "print", lines });

  return [
    print("help", HELP_LINES),
    print("whoami", [
      { text: `${AUTHOR.name} — ${AUTHOR.jobTitle} · Luxembourg`, tone: "ink" },
      { text: messages.homeTagline, tone: "steel" },
      { text: `status: ${messages.availability}`, tone: "acc" },
    ]),
    print("stack", stack(reads.training, messages)),
    print("projects", projects(reads.systems)),
    print("work", [
      route("/work", "systems index"),
      { text: "  only live systems carry metrics", tone: "steel" },
    ]),
    print("blog", [route("/blog", "writing log, newest first"), ...log(reads.posts)]),
    print("about", [route("/about", "operator file")]),
    print("cv", [{ text: `cv ${SOON}`, tone: "dim" }]),
    print("contact", [
      ...columns([
        ["mail", AUTHOR.email, "ink"],
        ["github", AUTHOR.github.replace("https://", ""), "steel"],
      ]),
      route("/contact", "the form"),
    ]),
    { name: "clear", effect: "clear", lines: [{ text: "buffer cleared — type help", tone: "dim" }] },
    { name: "matrix", effect: "matrix", lines: [{ text: "…ok. back to work.", tone: "dim" }] },
  ];
}
