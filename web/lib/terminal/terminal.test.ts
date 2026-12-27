import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SystemList } from "../api/systems.ts";
import type { Training } from "../api/training.ts";
import { NO_DATA } from "../state/words.ts";

import { type TerminalReads, terminalCommands } from "./commands.ts";
import { createEngine } from "./engine.ts";
import { INPUT_MAX, PROMPT } from "./input.ts";
import { RAIN_COLUMNS, RAIN_ROWS, rainRow } from "./matrix.ts";
import {
  BUFFER_MAX,
  EMPTY_BUFFER,
  append,
  clear,
  echo,
  register,
  resolve,
} from "./session.ts";

const training = (state: string) =>
  ({ modules: [{ no: "01", title: "Platform", tracks: [{ name: "Kubernetes", state }] }] }) as unknown as Training;

const systems = {
  systems: [
    { slug: "talos-prod", systemNo: "01", name: "talos-prod", state: "in_build" },
    { slug: "timseil-dev", systemNo: "02", name: "timseil.dev", state: "live" },
  ],
} as unknown as SystemList;

const NOTHING: TerminalReads = { training: null, systems: null, posts: null };

function output(input: string, reads: TerminalReads = NOTHING, locale: "en" | "de" = "en"): string[] {
  const found = resolve(register(terminalCommands(reads, locale)), input);
  return (found?.lines ?? []).map((line) => line.text);
}

describe("what a command prints", () => {
  it("changes `stack` when the state of a track changes", () => {
    const learning = output("stack", { ...NOTHING, training: training("learning") });
    const applied = output("stack", { ...NOTHING, training: training("applied") });

    assert.deepEqual(learning, ["  Kubernetes  LEARNING"]);
    assert.deepEqual(applied, ["  Kubernetes  APPLIED"]);
  });

  it("prints a state it does not know as no data", () => {
    assert.deepEqual(output("stack", { ...NOTHING, training: training("mastered") }), [
      `  Kubernetes  ${NO_DATA}`,
    ]);
  });

  it("reads the systems from the answer", () => {
    assert.deepEqual(output("projects", { ...NOTHING, systems }), [
      "  01  talos-prod   IN BUILD",
      "  02  timseil.dev  LIVE  ← you are here",
    ]);
  });

  it("admits it when nothing answered", () => {
    for (const name of ["stack", "projects", "blog"]) {
      assert.ok(output(name).join("\n").includes(NO_DATA), name);
    }
  });

  it("tells an empty log from an unreadable one", () => {
    const text = output("blog", { ...NOTHING, posts: { posts: [], skipped: [] } }).join("\n");
    assert.ok(text.includes("no entry yet"));
    assert.ok(!text.includes(NO_DATA));
  });

  it("names the route of the language the page is in", () => {
    assert.ok(output("work", NOTHING, "de")[0].startsWith("→ /de/work "));
    assert.ok(output("work")[0].startsWith("→ /work "));
  });

  it("documents every command but one, which is what help says", () => {
    const names = terminalCommands(NOTHING, "en").map((command) => command.name);
    const help = output("help");
    const documented = help.slice(0, -1).map((text) => text.trim().split(/\s+/)[0]);

    assert.deepEqual(
      names.filter((name) => !documented.includes(name)),
      ["matrix"],
    );
    assert.deepEqual(
      documented.filter((name) => !names.includes(name)),
      [],
    );
    assert.equal(help.at(-1), "warn: one command remains undocumented");
  });
});

describe("what a visitor can type", () => {
  it("keeps markup as text", () => {
    const typed = "<img src=x onerror=alert(1)>";
    assert.equal(echo(typed).text, `${PROMPT} ${typed}`);
    assert.deepEqual(output(typed), ["command not found: <img", "try help"]);
  });

  it("does not find what every object inherits", () => {
    for (const name of ["__proto__", "constructor", "toString", "hasOwnProperty"]) {
      assert.deepEqual(output(name), [`command not found: ${name}`, "try help"]);
    }
  });

  it("ignores case, surrounding space and arguments", () => {
    assert.deepEqual(output("  WHOAMI --all "), output("whoami"));
  });

  it("answers an empty line with nothing", () => {
    assert.equal(resolve(register(terminalCommands(NOTHING, "en")), "   "), null);
  });

  it("cuts a 100 KB paste", () => {
    const paste = "x".repeat(100_000);
    assert.equal(echo(paste).text.length, PROMPT.length + 1 + INPUT_MAX);
    assert.equal(output(paste)[0], `command not found: ${"x".repeat(INPUT_MAX)}`);
  });
});

describe("the buffer", () => {
  it("drops the oldest lines and never repeats an id", () => {
    let buffer = EMPTY_BUFFER;
    for (let i = 0; i < BUFFER_MAX + 20; i++) buffer = append(buffer, [echo(String(i))]);

    assert.equal(buffer.lines.length, BUFFER_MAX);
    assert.equal(buffer.lines[0].text, `${PROMPT} 20`);
    assert.equal(new Set(buffer.lines.map((line) => line.id)).size, BUFFER_MAX);
  });

  it("holds the cap for one output longer than itself", () => {
    const long = Array.from({ length: BUFFER_MAX * 2 }, (_, i) => echo(String(i)));
    assert.equal(append(EMPTY_BUFFER, long).lines.length, BUFFER_MAX);
  });

  it("gives the line after a clear a new id", () => {
    const full = append(EMPTY_BUFFER, [echo("a"), echo("b")]);
    const [line] = clear(full, [echo("c")]).lines;
    assert.equal(line.id, 2);
  });
});

describe("the rain", () => {
  it("is as wide as the sheet draws it, in every row", () => {
    for (let row = 0; row < RAIN_ROWS; row++) {
      const { text } = rainRow(7, row);
      assert.equal(text.length, RAIN_COLUMNS);
      assert.ok(text.trim().length > 0);
    }
  });

  it("draws a different row each time", () => {
    assert.notEqual(rainRow(7, 0).text, rainRow(7, 2).text);
    assert.notEqual(rainRow(7, 0).text, rainRow(8, 0).text);
  });
});

describe("the running session", () => {
  const commands = terminalCommands(NOTHING, "en");

  function session(step: number | null) {
    const seen: { lines: readonly { text: string }[] } = { lines: [] };
    const engine = createEngine(
      (lines) => {
        seen.lines = lines;
      },
      () => step,
    );
    return { engine, texts: () => seen.lines.map((line) => line.text) };
  }

  it("lets the rain end by itself", (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const { engine, texts } = session(10);
    engine.submit(commands, "matrix");
    t.mock.timers.tick(1_000);
    assert.equal(texts().length, 1 + RAIN_ROWS + 1);
    assert.equal(texts().at(-1), "…ok. back to work.");
  });

  it("is silent when interrupted without rain", () => {
    const { engine, texts } = session(null);
    engine.interrupt();
    assert.deepEqual(texts(), []);
  });

  it("stops the rain for the next command", (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const { engine, texts } = session(10);
    engine.submit(commands, "matrix");
    t.mock.timers.tick(20);
    engine.submit(commands, "clear");
    t.mock.timers.tick(1_000);
    assert.deepEqual(texts(), ["buffer cleared — type help"]);
  });
});
