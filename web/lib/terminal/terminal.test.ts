import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { SystemList } from "../api/systems.ts";
import type { Training } from "../api/training.ts";
import { NO_DATA } from "../state/words.ts";

import { type TerminalReads, terminalCommands } from "./commands.ts";
import { type Keystroke, SPOKEN_MAX, type View, createEngine, spoken } from "./engine.ts";
import { INPUT_MAX, PROMPT } from "./input.ts";
import { EMPTY_HISTORY, HISTORY_MAX, complete, lineAt, remember, step } from "./keys.ts";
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
    let seen: View = { lines: [], said: "", turn: 0 };
    const engine = createEngine(
      (view) => {
        seen = view;
      },
      () => step,
    );

    /** The new input line, and whether the browser's own meaning was taken. */
    const press = (key: string, value = "", held: Partial<Keystroke> = {}) => {
      let taken = false;
      const line = engine.key(
        {
          key,
          ctrlKey: false,
          altKey: false,
          metaKey: false,
          shiftKey: false,
          preventDefault: () => {
            taken = true;
          },
          ...held,
        },
        commands,
        value,
      );
      return { line, taken };
    };
    return { engine, press, view: () => seen, texts: () => seen.lines.map((line) => line.text) };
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
    const { press, texts } = session(null);
    press("Escape");
    press("c", "", { ctrlKey: true });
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

  it("walks back to an earlier command and forward to the unsent line", () => {
    const { engine, press } = session(null);
    engine.submit(commands, "whoami");
    engine.submit(commands, "stack");
    assert.deepEqual(press("ArrowUp", "wo"), { line: "stack", taken: true });
    assert.deepEqual(press("ArrowUp", "stack"), { line: "whoami", taken: true });
    assert.deepEqual(press("ArrowUp", "whoami"), { line: null, taken: false });
    assert.deepEqual(press("ArrowDown", "whoami"), { line: "stack", taken: true });
    assert.deepEqual(press("ArrowDown", "stack"), { line: "wo", taken: true });
    assert.deepEqual(press("ArrowDown", "wo"), { line: null, taken: false });
  });

  it("empties the buffer on Ctrl+L and keeps the line being typed", () => {
    const { engine, press, texts, view } = session(null);
    engine.submit(commands, "help");
    assert.deepEqual(press("l", "wh", { ctrlKey: true }), { line: null, taken: true });
    assert.deepEqual(texts(), []);
    assert.equal(view().said, "buffer cleared");
  });

  it("completes on Tab and says what it wrote", () => {
    const { press, view } = session(null);
    assert.deepEqual(press("Tab", "wh"), { line: "whoami", taken: true });
    assert.equal(view().said, "whoami");
  });

  it("lists several fits once, and the next Tab leaves", () => {
    const { press, texts } = session(null);
    assert.deepEqual(press("Tab", "c"), { line: "c", taken: true });
    assert.deepEqual(texts(), [`${PROMPT} c`, "cv  contact  clear"]);
    assert.deepEqual(press("Tab", "c"), { line: null, taken: false });
  });

  it("never keeps Tab from leaving when there is nothing to complete", () => {
    const { press } = session(null);
    for (const value of ["", "  ", "help", "nope", "help me"]) {
      assert.deepEqual(press("Tab", value), { line: null, taken: false }, value);
    }
    assert.deepEqual(press("Tab", "wh", { shiftKey: true }), { line: null, taken: false });
  });

  it("announces the same answer twice as two announcements", () => {
    const { engine, view } = session(null);
    engine.submit(commands, "about");
    const first = view();
    engine.submit(commands, "about");
    assert.equal(view().said, first.said);
    assert.notEqual(view().turn, first.turn);
  });

  it("does not announce the rain, only its end", (t) => {
    t.mock.timers.enable({ apis: ["setInterval"] });
    const { engine, view } = session(10);
    engine.submit(commands, "matrix");
    t.mock.timers.tick(20);
    assert.equal(view().said, "");
    t.mock.timers.tick(1_000);
    assert.equal(view().said, "…ok. back to work.");
  });
});

describe("what is read out", () => {
  const lines = (count: number) => Array.from({ length: count }, (_, i) => echo(String(i)));

  it("summarises an answer longer than the limit and no shorter one", () => {
    assert.ok(spoken("stack", lines(SPOKEN_MAX)).includes(`${PROMPT} 0. `));
    assert.equal(
      spoken("stack", lines(SPOKEN_MAX + 1)),
      `stack: ${String(SPOKEN_MAX + 1)} lines, printed above the input`,
    );
  });

  it("reads `help` out whole", () => {
    const help = terminalCommands(NOTHING, "en").find(({ name }) => name === "help");
    assert.ok(help !== undefined && spoken("help", help.lines).includes("whoami operator profile"));
  });
});

describe("the line being typed", () => {
  const commands = terminalCommands(NOTHING, "en");

  it("remembers neither an empty line nor a repeat, and has an end", () => {
    let history = remember(remember(remember(EMPTY_HISTORY, "help"), "help"), "   ");
    assert.deepEqual(history.entries, ["help"]);
    for (let i = 0; i < HISTORY_MAX + 5; i++) history = remember(history, String(i));
    assert.equal(history.entries.length, HISTORY_MAX);
    assert.equal(history.entries[0], "5");
  });

  it("has nothing to recall before the first command", () => {
    assert.equal(step(EMPTY_HISTORY, -1, "x"), null);
    assert.equal(lineAt(EMPTY_HISTORY), "");
  });

  it("grows a word as far as its commands agree", () => {
    const two = [
      { name: "contact", effect: "print", lines: [] },
      { name: "context", effect: "print", lines: [] },
    ] as const;
    assert.deepEqual(complete(two, "c"), { value: "cont", choices: [] });
    assert.deepEqual(complete(two, "cont"), { value: "cont", choices: ["contact", "context"] });
  });

  it("ignores case and does not give the undocumented command away", () => {
    assert.deepEqual(complete(commands, "HE"), { value: "help", choices: [] });
    assert.equal(complete(commands, "m"), null);
  });
});
