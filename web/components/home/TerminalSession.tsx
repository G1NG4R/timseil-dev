// 'use client' because it is a session: what was typed, what came back and the
// rain's clock live in this tab and nowhere else. Every answer arrives from the
// server as finished lines, so typing costs no request. ADR 0086.
"use client";

import {
  type CSSProperties,
  type ReactNode,
  type SubmitEvent,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import type { Engine, View } from "@/lib/terminal/engine";
import { INPUT_MAX, PROMPT, TERMINAL_INPUT_ID, clip } from "@/lib/terminal/input";
import type { Command } from "@/lib/terminal/session";

const nothingToSubscribe = () => () => undefined;

const EMPTY: View = { lines: [], said: "", turn: 0 };

const NOT_LOADED = "the terminal did not load — reload the page";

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
  const [{ lines, said, turn }, setView] = useState(EMPTY);
  const [value, setValue] = useState("");
  const body = useRef<HTMLDivElement>(null);
  const loading = useRef<Promise<void> | null>(null);
  const engine = useRef<Engine | null>(null);

  // The terminal scrolls itself and never the page, which `scrollIntoView` would.
  useEffect(() => {
    if (body.current !== null && lines.length > 0) body.current.scrollTop = body.current.scrollHeight;
  }, [lines]);

  useEffect(() => () => void engine.current?.stop(), []);

  const load = () =>
    (loading.current ??= import("@/lib/terminal/engine").then(
      ({ createEngine }) => {
        engine.current = createEngine(setView);
      },
      () => {
        loading.current = null;
        setView({
          lines: [{ id: -1, row: 0, text: NOT_LOADED, tone: "alert" }],
          said: NOT_LOADED,
          turn: -1,
        });
      },
    ));

  const submit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValue("");
    void load().then(() => engine.current?.submit(commands, value));
  };

  return (
    <div className="term-body" ref={body}>
      {children}

      {lines.map((line) => (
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

      <div className="term-said" aria-live="polite">
        <span key={turn}>{said}</span>
      </div>

      {hydrated ? (
        <form className="terminal-input" onSubmit={submit}>
          {/* The label fills the rest of the body, so a click anywhere below the
              last line lands in the input without a handler. */}
          <label className="term-line">
            <span className="term-prompt" aria-hidden="true">
              {PROMPT}
            </span>
            <span className="term-field">
              {/* Out of the Tab order where it stands: the page is read first and
                  the terminal comes last, through the link that ends <main>. */}
              <input
                id={TERMINAL_INPUT_ID}
                tabIndex={-1}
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
                onFocus={() => void load()}
                onKeyDown={(event) => {
                  const next = engine.current?.key(event, commands, value) ?? null;
                  if (next !== null) setValue(next);
                }}
              />
              {value === "" ? <span className="term-caret" aria-hidden="true" /> : null}
            </span>
          </label>
        </form>
      ) : null}
    </div>
  );
}
