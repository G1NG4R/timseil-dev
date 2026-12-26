// 'use client' because it is a session: what was typed, what came back and the
// rain's clock live in this tab and nowhere else. Every answer arrives from the
// server as finished lines, so typing costs no request. ADR 0086.
"use client";

import {
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { parseMs } from "@/lib/scramble";
import { RAIN_ROWS, rainRow } from "@/lib/terminal/matrix";
import {
  type Command,
  EMPTY_BUFFER,
  INPUT_MAX,
  type Line,
  PROMPT,
  append,
  clear,
  clip,
  echo,
  register,
  resolve,
} from "@/lib/terminal/session";

const nothingToSubscribe = () => () => undefined;

/** The token's step between two rows, or `null` when nothing should move. */
function rainStep(): number | null {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
  return parseMs(getComputedStyle(document.documentElement).getPropertyValue("--d-row"));
}

export function TerminalSession({
  commands,
  children,
}: {
  commands: readonly Command[];
  children: ReactNode;
}) {
  // An input that cannot answer yet is a dead control, so the server sends none.
  const hydrated = useSyncExternalStore(
    nothingToSubscribe,
    () => true,
    () => false,
  );
  const [buffer, setBuffer] = useState(EMPTY_BUFFER);
  const [value, setValue] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const rain = useRef<number | null>(null);

  // The terminal scrolls itself and never the page, which `scrollIntoView` would.
  useEffect(() => {
    if (body.current !== null && buffer.next > 0) body.current.scrollTop = body.current.scrollHeight;
  }, [buffer]);

  useEffect(
    () => () => {
      if (rain.current !== null) window.clearInterval(rain.current);
    },
    [],
  );

  const print = (lines: readonly Line[]) => {
    setBuffer((current) => append(current, lines));
  };

  const stopRain = (): boolean => {
    if (rain.current === null) return false;
    window.clearInterval(rain.current);
    rain.current = null;
    return true;
  };

  const startRain = (ending: readonly Line[]) => {
    const seed = Math.floor(performance.now());
    const step = rainStep();
    if (step === null) {
      print([...Array.from({ length: RAIN_ROWS }, (_, row) => rainRow(seed, row)), ...ending]);
      return;
    }

    let row = 0;
    rain.current = window.setInterval(() => {
      if (row < RAIN_ROWS) {
        print([rainRow(seed, row)]);
        row += 1;
        return;
      }
      stopRain();
      print(ending);
    }, step);
  };

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    stopRain();
    setValue("");

    const command = resolve(register(commands), value);
    if (command?.effect === "clear") {
      setBuffer((current) => clear(current, command.lines));
      return;
    }

    print([echo(value), ...(command?.effect === "print" ? command.lines : [])]);
    if (command?.effect === "matrix") startRain(command.lines);
  };

  const interrupt = (event: KeyboardEvent<HTMLInputElement>) => {
    const asked = event.key === "Escape" || (event.ctrlKey && event.key.toLowerCase() === "c");
    if (asked && stopRain()) print([{ text: "^C", tone: "dim" }]);
  };

  return (
    <div className="term-body" ref={body}>
      {children}

      {buffer.lines.map((line) => (
        <div
          key={line.id}
          className="term-out"
          data-line={line.tone}
          style={{ "--row": line.row } as CSSProperties}
          aria-hidden={line.tone === "rain" || line.tone === "rain-dim" ? true : undefined}
        >
          {line.text}
        </div>
      ))}

      {hydrated ? (
        <form className="terminal-input" onSubmit={submit}>
          {/* The label fills the rest of the body, so a click anywhere below the
              last line lands in the input without a handler. */}
          <label className="term-line">
            <span className="term-prompt" aria-hidden="true">
              {PROMPT}
            </span>
            <span className="term-field">
              <input
                className="term-input"
                aria-label="terminal input — type help"
                value={value}
                maxLength={INPUT_MAX}
                autoComplete="off"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
                onChange={(event) => {
                  setValue(clip(event.target.value));
                }}
                onKeyDown={interrupt}
              />
              {value === "" ? <span className="term-caret" aria-hidden="true" /> : null}
            </span>
          </label>
        </form>
      ) : null}
    </div>
  );
}
