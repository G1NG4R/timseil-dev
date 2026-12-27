// A Server Component, and it has to stay one. It calls no dynamic API —
// no headers(), no cookies() — because the shell is prerendered, and one dynamic
// call in the root layout takes every page out of the static pass. ADR 0043
// spells out why that matters: a nonce and a fully prerendered shell are
// mutually exclusive.
//
// G4 ADDED ONE STREAMED WORD AND NOT A DYNAMIC HEADER. MenuStatus below waits
// for a request; the <header>, the column, the two hairlines and the ruler do
// not. That is the whole shape of Cache Components — the boundary moved down to
// the one value that needs it instead of taking the tree with it.
//
// Everything that needs the browser is a leaf below: the wordmark and the nav
// need the path, the language button needs keyboard state, the clock needs the
// time, and the menu needs to be open or closed. The <header>, the column, the
// two hairlines and the ruler are static HTML.

import { Suspense } from "react";

import { Clock } from "@/components/Clock";
import { LangMenu } from "@/components/LangMenu";
import { MobileMenu } from "@/components/MobileMenu";
import { NavLinks } from "@/components/NavLinks";
import { NoData } from "@/components/state/NoData";
import { StatusDot } from "@/components/state/StatusDot";
import { Wordmark } from "@/components/Wordmark";
import { footerHealthNow } from "@/lib/api/readers";
import { hasLog, postsOrNull } from "@/lib/content/posts";
import { navLabels, type Messages, type RouteDictionary } from "@/lib/i18n/messages";
import { stateLabel } from "@/lib/state/words";

/**
 * The header: 66px, the same on all ten pages, 52px below 900.
 *
 * The sheet is emphatic that this is one component and not a per-page bar:
 * "Auf jeder Seite gleich, darunter das 5px-Lineal. Keine Kopfzeile über
 * Padding, keine Ausnahme für Fallstudien oder Kontakt." Two pages used to draw
 * their own; K-04 and K-18 are that finding.
 *
 * THE RIGHT-HAND GROUP IS ONE FLEX ROW. In the sheet the four entries, the two
 * hairlines, the language button and the clock share a single `gap: 30`, and all
 * of them disappear together below 900 — the mobile header is the wordmark and
 * the button, nothing else. `.nav-desktop` is that group, which is exactly what
 * layout.css has been hiding at 900 since G1.
 */
export function SiteHeader({ dictionary }: { dictionary: RouteDictionary }) {
  const { messages, textLang } = dictionary;
  const labels = navLabels(messages);
  // THE ONE READ THE CHROME MAKES, AND IT STAYS INSIDE THE STATIC SHELL.
  // `readdirSync` is synchronous and touches files that are in the image, so it
  // is not the dynamic access this file's head forbids — no headers(), no
  // cookies(), nothing that needs a request. The two nav components get the
  // answer as a boolean and turn it into rows through the same `navEntries`.
  const hasEntries = hasLog(postsOrNull());

  return (
    <header className="col" lang={textLang}>
      <div className="head">
        <Wordmark />
        <span className="head-spacer" />
        <div className="nav-desktop">
          <NavLinks labels={labels} hasLog={hasEntries} mainAria={messages.navMainAria} />
          <span className="head-rule" aria-hidden="true" />
          <LangMenu
            strings={{
              aria: messages.langAria,
              label: messages.langLabel,
              esc: messages.langEsc,
              note: messages.langNote,
            }}
          />
          <span className="head-rule" aria-hidden="true" />
          <Clock />
        </div>
        {/* Always rendered, hidden by CSS above 900. Not a conditional: a tree
            that depends on the viewport is a tree the server gets wrong. */}
        <MobileMenu
          labels={labels}
          hasLog={hasEntries}
          strings={{
            menuAria: messages.menuAria,
            mainAria: messages.navMainAria,
            closeAria: messages.menuCloseAria,
            close: messages.menuClose,
            langLabel: messages.langLabel,
          }}
        >
          <MenuFoot messages={messages} />
        </MobileMenu>
      </div>
      {/* Desktop only; layout.css drops it at 900, where a 5px ruler under a
          52px header is a tenth of the header. */}
      <div className="ruler" aria-hidden="true" />
    </header>
  );
}

/** The half of the mobile menu that is the same open or closed. */
function MenuFoot({ messages }: { messages: Messages }) {
  return (
    <>
      <p className="menu-section">
        <span>{messages.channel}</span>
        <span className="bar" aria-hidden="true" />
      </p>
      <a className="menu-mail" href="mailto:contact@timseil.dev">
        contact@timseil.dev
      </a>
      <p className="menu-note">{messages.respond}</p>

      <p className="menu-strip">
        {/* The resting state, not a loading state — the same `— NO DATA` the
            footer's meta bar falls back to, from the same component. */}
        <Suspense fallback={<NoData />}>
          <MenuStatus messages={messages} />
        </Suspense>
        <span className="head-spacer" />
        <Clock />
      </p>
    </>
  );
}

/**
 * The one state the mobile menu's strip streams in.
 *
 * Deliberately the SAME component the footer renders, from the same cached
 * answer: two places that show one fact must not be able to draw it two ways.
 * Until G6 they shared a string (`onlineText`) and each drew its own grey dot
 * beside it; now they share the dot too.
 */
async function MenuStatus({ messages }: { messages: Messages }) {
  const { status } = await footerHealthNow();
  if (status === null) return <NoData />;
  return <StatusDot state={status} label={stateLabel(status, messages)} />;
}
