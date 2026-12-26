// The register and the buffer, as pure functions. A command is looked up, never
// evaluated: nothing here builds a path, a URL or markup from what was typed.
// ADR 0086.
//
// NOTHING IMPORTED: this is the half the browser downloads.

export type LineTone = "echo" | "ink" | "steel" | "dim" | "acc" | "amber" | "alert" | "rain" | "rain-dim";

export interface Line {
  readonly text: string;
  readonly tone: LineTone;
}

export interface Command {
  readonly name: string;
  readonly effect: "print" | "clear" | "matrix";
  readonly lines: readonly Line[];
}

export interface BufferLine extends Line {
  readonly id: number;
  /** Position within its own output, which is what staggers the reveal. */
  readonly row: number;
}

export interface Buffer {
  readonly next: number;
  readonly lines: readonly BufferLine[];
}

export const PROMPT = "tim@vps:~$";
export const INPUT_MAX = 200;
export const BUFFER_MAX = 500;
export const EMPTY_BUFFER: Buffer = { next: 0, lines: [] };

export function clip(raw: string): string {
  return raw.slice(0, INPUT_MAX);
}

/** A `Map` and not an object, so `__proto__` and `constructor` are unknown. */
export function register(commands: readonly Command[]): ReadonlyMap<string, Command> {
  return new Map(commands.map((command) => [command.name, command]));
}

export function resolve(commands: ReadonlyMap<string, Command>, raw: string): Command | null {
  const typed = clip(raw).trim().split(/\s+/, 1)[0];
  if (typed === "") return null;

  return (
    commands.get(typed.toLowerCase()) ?? {
      name: "",
      effect: "print",
      lines: [
        { text: `command not found: ${typed}`, tone: "alert" },
        { text: "try help", tone: "dim" },
      ],
    }
  );
}

export function echo(raw: string): Line {
  return { text: `${PROMPT} ${clip(raw)}`, tone: "echo" };
}

export function append(buffer: Buffer, lines: readonly Line[]): Buffer {
  const added = lines.map((line, row) => ({ ...line, id: buffer.next + row, row }));
  return {
    next: buffer.next + lines.length,
    lines: [...buffer.lines, ...added].slice(-BUFFER_MAX),
  };
}

export function clear(buffer: Buffer, lines: readonly Line[]): Buffer {
  return append({ next: buffer.next, lines: [] }, lines);
}
