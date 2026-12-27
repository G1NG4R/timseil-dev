import { TerminalSession } from "@/components/home/TerminalSession";
import { NoData } from "@/components/state/NoData";
import { StatusDot } from "@/components/state/StatusDot";
import { MARKS, type StateKey } from "@/lib/state/words";
import { HELP_LINES } from "@/lib/terminal/commands";
import type { Command } from "@/lib/terminal/session";

/**
 * The terminal's frame, its boot rows and — once the server has answered — the
 * session inside it. ADR 0086.
 *
 * THE BOOT ROWS ARE NOT THE SHEET'S. Its eight lines are "postgres 16:
 * accepting connections", "4/4 healthy" and "#a41f9c2 · 42s": numbers no system
 * on this host produced. What stands here is the one thing the page measured.
 *
 * TWO WORDINGS IN ONE MARKUP, and styles/layout.css picks. Where there is an
 * input the bar says `TRY: HELP`; under a coarse pointer and without JavaScript
 * there is none, and it says `READ-ONLY` over the list of commands.
 *
 * ENGLISH IN EVERY LANGUAGE, so the frame is a `lang="en"` island like every
 * other log on this site (ADR 0083).
 */
export function TerminalPanel({
  status,
  commands,
}: {
  /** What `/api/health` said about the api, or `null` when it said nothing —
   *  which is also the resting state the Suspense fallback renders. */
  status: StateKey | null;
  /** `null` while the server is still asking: the fallback takes no input. */
  commands: readonly Command[] | null;
}) {
  const boot = (
    <ul className="st-log" lang="en">
      <li className="term-row">
        <span className="term-key">api</span>
        {/* LIVE rather than ONLINE because the subject is one system and not the
            delivery of this page: STATE.05 keeps those two words apart. */}
        {status === null ? <NoData /> : <StatusDot state={status} label={MARKS[status].label} />}
      </li>
      <li className="term-row term-hint">type help</li>
      {HELP_LINES.map(({ text, tone }) => (
        <li key={text} className="term-out term-readonly" data-line={tone}>
          {text}
        </li>
      ))}
    </ul>
  );

  return (
    <div className="term marks" lang="en">
      <span className="term-corners marks" aria-hidden="true" />
      <div className="term-bar">
        <span className="term-lights" aria-hidden="true">
          <span className="term-light" />
          <span className="term-light" />
          <span className="term-light" />
        </span>
        <span className="term-title">tim@vps: ~ — ssh</span>
        <span className="term-soon term-readonly">READ-ONLY</span>
        <span className="term-soon term-hint">TRY: HELP</span>
      </div>

      {commands === null ? (
        <div className="term-body">{boot}</div>
      ) : (
        <TerminalSession commands={commands}>{boot}</TerminalSession>
      )}
    </div>
  );
}
