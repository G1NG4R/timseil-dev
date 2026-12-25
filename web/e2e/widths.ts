import { bodyOf, proseLines } from "../lib/content/body";
import { POSTS_DIR, postSource, readPosts } from "../lib/content/posts";
import { LOG_ROWS } from "../lib/home/posts";

/**
 * The seven widths, in one place, because they are one list.
 *
 * CLAUDE.md, "Prüfbreiten": 1440 · 1081 · 1079 · 1024 · 899 · 719 · 390 — every
 * switch from both sides. 1081/1079 and 900/899 are pairs on purpose: they sit
 * one pixel apart around a breakpoint, so a rule that fires at the wrong
 * comparison is caught rather than straddled.
 *
 * The heights are not a measurement of anything and are chosen to be tall
 * enough that a page is not scrolled by accident.
 */
export const WIDTHS = [1440, 1081, 1079, 1024, 899, 719, 390] as const;

export type Width = (typeof WIDTHS)[number];

/** Below this the mobile menu button exists and the desktop nav does not. */
export const MOBILE_BREAKPOINT = 900;

export function heightFor(width: Width): number {
  return width < MOBILE_BREAKPOINT ? 844 : 900;
}

/**
 * Whether this repository holds a log, and the oldest entry if it does.
 *
 * READ, NOT WRITTEN, AND THE COMMENT THIS REPLACES SAID NOT TO. It read: "a slug
 * is hard-coded here for the reason CASE_STUDY is: the rig has no api, and a
 * list read at test time would be a second implementation of
 * lib/content/posts.ts." The first half still holds. The second one does not
 * apply to what is below, because this is not a second implementation — it is
 * the first one, imported. `e2e/notfound.spec.ts` reaches into `../lib/` the
 * same way and for the same reason.
 *
 * WHAT ACTUALLY FORCED IT is U2: the constant named
 * `001-zero-downtime-measured-not-claimed`, and ADR 0079 deleted that file along
 * with the other twenty-four. A hard-coded slug for a file that was deleted is
 * not a fact that went stale, it is an address that cannot exist. The older
 * finding below — `BLOG_POST_NEWEST` was wrong before its own branch merged — is
 * why this reads the OLDEST rather than "the newest": a constant that says "the
 * newest" is a fact about the corpus written where the corpus cannot reach it,
 * and that is still true.
 *
 * AND THE FIRST ENTRY AFTER U2 FOUND THE REST OF THEM (#506). The route was
 * read, but six specs still typed the old corpus — its title, its slug, a word
 * to search for, three rows, a pull quote, a neighbour — and went red at once
 * against `001-the-probe-slept-through-its-outages`. Everything below is what
 * those specs need to know about the log, read from the files the build reads.
 *
 * THE OLDEST, NOT THE NEWEST, for the reason it was always the oldest: `001-…`
 * has no previous entry, so its foot draws the sheet's one empty state without
 * anything having to be arranged.
 */
const POSTS = readPosts(POSTS_DIR).posts;

export const POST_COUNT = POSTS.length;

/** Whether the specs that need an entry have one. `test.skip` reads it. */
export const HAS_LOG = POST_COUNT > 0;

/** The oldest entry, or `null` while nobody has written one. */
export const OLDEST_POST = POSTS.at(-1) ?? null;

/** The oldest entry's route, or `null` while nobody has written one. */
export const BLOG_POST = OLDEST_POST === null ? null : `/blog/${OLDEST_POST.slug}`;

/** How many rows SYS.04 draws: the sheet's three, or fewer while fewer exist. */
export const HOME_LOG_ROWS = Math.min(LOG_ROWS, POST_COUNT);

/**
 * Whether the oldest entry writes a blockquote, which is the only thing the
 * sheet's `post-quote-size` can be measured on. A pull quote is something an
 * author chooses, not something the renderer owes every page.
 */
export const BLOG_POST_HAS_QUOTE = OLDEST_POST !== null && hasBlockquote(OLDEST_POST.slug);

function hasBlockquote(slug: string): boolean {
  const raw = postSource(slug);
  if (raw === null) throw new Error(`content/posts/${slug}.mdx was listed and cannot be read`);
  return proseLines(bodyOf(raw)).some((line) => /^ {0,3}>/.test(line));
}

// THERE IS NO `BLOG_POST_NEWEST`, AND THE FIRST DRAFT OF THIS FILE HAD ONE. It
// named `021-…`, and the phase that wrote it shipped `022-…` in the same pull
// request — so the constant was wrong before the branch was merged, and the test
// that used it went red on the run after the post was added. A constant that
// says "the newest" is a fact about the corpus written down somewhere the corpus
// cannot reach.
//
// blog-post.spec.ts walks the chain instead: from the oldest entry, follow NEXT
// until a foot has none. That is slower and it asserts more — that the log is one
// unbroken chain and that exactly its two ends are empty.

/**
 * The log index. H9b — the seventh page with a spec of its own.
 *
 * A ROUTE AND NOT A SLUG, which is the difference from `BLOG_POST` above. There
 * is one index and it is at one address, so nothing here can go stale the way
 * `BLOG_POST_NEWEST` did within a single pull request. It stays in `ROUTES`
 * whether or not the log holds anything: since U2 it answers with its own empty
 * panel, which is a state an accessibility sweep should be walking over.
 */
export const BLOG = "/blog";

/**
 * The routes that exist today.
 *
 * Stage H builds thirteen pages and this list grows with them. It is a list
 * rather than a crawl because a crawl cannot tell a route that is missing from
 * a route that was never meant to be there, and the point of an accessibility
 * sweep is to be exhaustive over something stated.
 *
 * ONE OF THEM IS CONDITIONAL SINCE U2. An entry's route is in this list while an
 * entry exists; with none, `/blog/<anything>` is a 404 and sweeping it would be
 * sweeping the 404, which `notfound.spec.ts` already owns.
 */
export const ROUTES = [
  "/",
  "/about",
  "/work",
  // H1. The first route with a segment in it, and the first one that is allowed
  // to be indexed besides `/`. content/case-studies is the list of slugs that
  // exist; there is one.
  "/work/timseil-dev",
  BLOG,
  // H9a. The oldest entry, on purpose: it is the one post whose foot draws the
  // empty state on the PREVIOUS side, so an accessibility sweep over this route
  // sweeps the state as well as the page. The newest entry's own empty state is
  // blog-post.spec's to drive, because it can navigate to it.
  ...(BLOG_POST === null ? [] : [BLOG_POST]),
  "/contact",
  "/privacy",
  "/imprint",
] as const;

/** The case study every width test drives. One system has a page today. */
export const CASE_STUDY = "/work/timseil-dev";

/** The homepage. H3 — the second route with a spec of its own. */
export const HOME = "/";

/** The work index. H6 — the third. */
export const WORK = "/work";

/** `/contact`. H8 — the fifth page with a spec of its own, and the only route
 *  on this site that a browser POSTs to. */
export const CONTACT = "/contact";

/**
 * An address that resolves to nothing. H10.
 *
 * IT IS NOT IN `ROUTES`, and that list's own comment is the reason: it holds
 * "the routes that exist", and it is a list rather than a crawl precisely so
 * that "a crawl cannot tell a route that is missing from a route that was never
 * meant to be there". This is the second kind. Its accessibility sweep lives in
 * notfound.spec.ts instead, where the thing being swept is stated rather than
 * inferred.
 *
 * THE VALUE IS NONSENSE ON PURPOSE and must stay that way: the moment somebody
 * mounts `/no-such-address`, this file is where the test starts passing for the
 * wrong reason.
 */
export const NOT_FOUND = "/no-such-address";

/** The two failures H13 causes on purpose. Both are 404 unless the rig's
 *  `DEV_ERROR_DRILL` is set — see lib/errors/drill.ts.
 *
 *  They are two addresses rather than one because they are two different
 *  answers, and the difference is the phase's finding: the first is where the
 *  STATUS is right and there is no page, the second is where the PAGE is right
 *  and the status is 200. */
export const ERROR_BEFORE_FIRST_BYTE = "/error-drill/render";
export const ERROR_IN_A_HOLE = "/error-drill/stream";

/** H13b. The failure `error.tsx` cannot catch: a root layout that throws, so
 *  app/global-error.tsx replaces the whole document. Outside `app/[lang]/` on
 *  purpose — app/drill/[mode]/layout.tsx says why. */
export const ERROR_IN_THE_ROOT = "/drill/root";

/**
 * The two widths the Blog Post sheet draws.
 *
 * The same two About and Contact have, and the Intermediate Widths sheet says
 * why in one sentence that names this page: "Fliesstext, Blog, About, Contact
 * und Legal fliessen, dort ist nichts zu entscheiden." There is no 1024 frame
 * for a page whose only fixed column is a 196px rail.
 */
export const BLOG_POST_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * The two widths the Blog Index sheet draws — the same two, and the same
 * sentence names it: "Fliesstext, Blog, About, Contact und Legal fliessen,
 * dort ist nichts zu entscheiden." Its one fixed geometry is the five-track
 * entry row, and layout.css stacks it at the 1080 switch the post page already
 * uses rather than owing a frame at 1024.
 */
export const BLOG_INDEX_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * Where `/blog` changes shape. THREE OF THE FOUR, and unlike `/work` none of
 * the absences is a fact about the rig: this page reads no endpoint, so every
 * row it draws is in the document at every width.
 *
 * 1080 carries TWO components rather than one — the header grid and the entry
 * row — and they share the switch rather than each taking its own, which is
 * layout.css's standing rule ("Kein Bauteil bekommt seinen eigenen Wert"). The
 * chip row turns from a wrap into a scroller at the same width, which is a
 * third thing moving on one edge and still one edge.
 *
 * THERE IS NO 560. `.log-row` on the homepage has one and this row does not:
 * the entry row is already stacked from 1079 down, so there is nothing left for
 * a fourth switch to rearrange.
 */
export const BLOG_SWITCHES = [1080, 900, 720] as const;

/**
 * The two widths the Contact sheet draws.
 *
 * Two, like About and the homepage, and the Intermediate Widths sheet declines
 * a third IN WRITING rather than by omission: "Fliesstext, Blog, About, Contact
 * und Legal fliessen, dort ist nichts zu entscheiden." The 1024 frames exist
 * for pages with a fixed column to rebuild, and the one fixed column on this
 * page — the 520px TX trace — is drawn at 1440 and gone below 1080, which is a
 * switch this file already lists rather than a frame the sheet owes.
 */
export const CONTACT_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * Where the two-column rows collapse, from the Intermediate Widths sheet.
 *
 * 1080 is not a round number chosen for tidiness: the case study's spec rail is
 * the component that sets it. 400px rail + 80px gap + 517px of reading measure
 * (68 characters at 15px Geist) is 997, in a content column that is the window
 * minus 80 — so the row breaks at 1077, rounded up so that every two-column
 * component in the site switches at one width.
 */
export const RAIL_BREAKPOINT = 1080;

/**
 * The four switches layout.css owns, in the order it declares them.
 *
 * They are the ONLY widths at which this site is allowed to change shape, and
 * that is a rule the Intermediate Widths sheet states rather than a summary of
 * the stylesheet: "EIN SCHALTER FÜR ALLE ZWEISPALTER: 1080 gilt für Hero,
 * Fallstudien-Hero, Spec-Rail, Constraints und Architektur gemeinsam. Kein
 * Bauteil bekommt seinen eigenen Wert, auch wenn er rechnerisch günstiger
 * wäre."
 *
 * Each is the FIRST width at which the wider layout no longer applies — the
 * media queries are written `max-width: 1079`, `899`, `719`, `559`, so the
 * change happens between `n` and `n - 1`.
 */
export const SWITCHES = [1080, 900, 720, 560] as const;

/**
 * The content column, as the sheet tabulates it.
 *
 * `LAYOUT.03`: `width: min(1160px, 100% - 80px)`. Above 1240 the column stands
 * at 1160 and the margins grow; from 1240 down the margin is 40 and the column
 * follows the window. The sheet is explicit that 1240 is not a switch — "der
 * Punkt, an dem sich die beiden Grenzen treffen" — so it needs no media query
 * and appears in no protocol.
 *
 * 390 is the exception and it is a real rule: below 560 the column is
 * `calc(100% - 44px)`, which is the mobile artboard's 22px margin on each side.
 *
 * TRANSCRIBED, NOT DERIVED. lib/chrome.test.ts states the reason: a table the
 * implementation reads is not an oracle, it is a second copy of the answer.
 * `column()` below computes the same numbers a different way, and sweep.spec.ts
 * holds the two against each other.
 */
export const COLUMN_TABLE: readonly { viewport: number; column: number; margin: number }[] = [
  { viewport: 1440, column: 1160, margin: 140 },
  { viewport: 1280, column: 1160, margin: 60 },
  { viewport: 1240, column: 1160, margin: 40 },
  { viewport: 1080, column: 1000, margin: 40 },
  { viewport: 1024, column: 944, margin: 40 },
  { viewport: 960, column: 880, margin: 40 },
  { viewport: 900, column: 820, margin: 40 },
  { viewport: 390, column: 346, margin: 22 },
];

/** The formula, so the sweep can check between the table's rows as well as on them. */
export function column(viewport: number): number {
  if (viewport < 560) return viewport - 44;
  return Math.min(1160, viewport - 80);
}

/**
 * The widths a sheet actually draws the case study at.
 *
 * THREE, NOT TWO, and the third was found in H1b. `case-study.spec.ts` says in
 * its header that "five of the seven widths have no drawing to be compared
 * against" — that was one artboard short. `Case Study Template` draws 1440 and
 * 390; `Intermediate Widths` draws the case study a third time at 1024
 * (artboard `#1c`, `data-screen-label="Fallstudie 1024"`), which is the frame
 * that annotates the single-column rebuild.
 *
 * So four of the seven checked widths have no drawing: 1081, 1079, 899, 719.
 * They are covered by the sweep instead, which asks a different question — not
 * "does this match a picture" but "does this obey the arithmetic of its grid".
 */
export const DRAWN_WIDTHS = [1440, 1024, 390] as const;

/**
 * The widths a sheet draws the HOMEPAGE at. Two, and the Intermediate Widths
 * sheet says why there is no third in the same breath as it draws one for the
 * case study: "DIE STARTSEITE FEHLT ABSICHTLICH: ihr Umbau ist der einfachste
 * von allen — Terminal unter den Hero-Text, Reihenfolge bleibt. Die Zahl dafür
 * steht im Register, ein Bild hätte nichts hinzugefügt."
 */
export const HOME_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * Where the homepage changes shape. ALL FOUR SINCE H5c, and the fourth took
 * three phases to arrive because everyone predicted it from the wrong section.
 *
 * 560 turns table rows into cards — `.work-row`, `.sys-row`, `.log-row`.
 *
 * H3 WROTE THAT NONE OF THOSE WAS ON THIS PAGE "UNTIL H5 FILLS SYS.02 AND
 * SYS.04", AND H5a FOUND THAT REASON TO BE THE WRONG ONE. SYS.02 is built and
 * `.sys-row` still never appears here, because this rig runs a production build
 * with NO API — playwright.config.ts says so — and a system list with no answer
 * renders an EmptyState rather than rows. The case study's sweep is unaffected
 * only because its five metric tiles draw `— NO DATA` and stay in the document;
 * a list has nothing to draw one of.
 *
 * AND 560 TURNED OUT NOT TO BE `.sys-row`'s SWITCH ANYWAY. It resolves at 1080 —
 * six tracks carry 526px that will not shrink, so below that the description
 * column collapses and at 560 the row is wider than its container. That is
 * measured, in layout.css beside the rule.
 *
 * `.sys-row`'s SWITCH IS THEREFORE STILL NOT MEASURED HERE. It is measured where
 * the rows exist — e2e/gallery.systems.spec.ts, at /dev/components — which is
 * the arrangement `home.sheet.spec.ts` uses for ten of its measurements and
 * H2b's finding one page over: a rule about a component has to be checked where
 * the component is.
 *
 * SO THE EDGE CAME FROM `.log-row`, WHICH IS THE ONE ROW ON THIS PAGE THAT DOES
 * NOT NEED AN API. SYS.04 reads content/posts out of the repository, and the rig
 * has the repository — so three real rows stand here in every run, they switch
 * at 560, and the sweep can finally see an edge that has been declared in
 * layout.css since G1 with nothing to move.
 *
 * WHICH IS ALSO WHY THE OLD PARAGRAPH IS GONE. It said a fourth entry here would
 * report "there is no api in this rig" rather than "a switch is missing". That
 * was true of `.sys-row` and it is not true of this one: `.log-row` is on the
 * page for the same reason at every width, so the edge it makes is a fact about
 * the stylesheet and not about the fixture.
 */
// AND U2 TOOK THE FOURTH ONE AWAY AGAIN, WHICH IS THE SAME SENTENCE READ
// BACKWARDS. The 560 edge exists on this page because `.log-row-link` gives up
// its columns there — so it is an edge of SYS.04, and SYS.04 is not drawn while
// the log is empty (ADR 0079). The rule in layout.css is unchanged and the
// switch is not missing; there is nothing on the page that answers to it, which
// is exactly what `/work` says about the same number one entry down. It comes
// back with the first entry, together with the probe that reads it.
export const HOME_SWITCHES = HAS_LOG ? ([1080, 900, 720, 560] as const) : ([1080, 900, 720] as const);

/**
 * The widths a sheet draws the WORK INDEX at. Three, like the case study and
 * unlike the homepage: the Work Index sheet draws 1440 and 390, and the
 * Intermediate Widths sheet adds a 1024 frame of its own — "1024 · Work Index —
 * Vorschauspalte weg, Name gewinnt 154px", which is the frame that annotates
 * the five-track rebuild.
 */
export const WORK_DRAWN_WIDTHS = [1440, 1024, 390] as const;

/**
 * Where `/work` changes shape. THREE OF THE FOUR, and the missing one is a fact
 * about this rig rather than about the page.
 *
 * 1080 collapses the header grid — the deck and the four stat tiles stop being
 * two columns. 900 is the chrome, ADR 0044. 720 drops the display step to 34.
 *
 * 560 IS NOT HERE BECAUSE NOTHING ON THIS PAGE ANSWERS TO IT, and that is H5a's
 * finding for `.sys-row` arriving at the second row on this site: the rig runs
 * a production build with NO API — playwright.config.ts says so — and a system
 * list with no answer renders an EmptyState rather than rows. `.work-row` is
 * therefore never in the document on `/work`, at any width.
 *
 * AND THE ROW'S OWN SWITCHES ARE MEASURED WHERE IT EXISTS. H6 moved
 * `.work-row` off 560 and onto 900 after measuring it — layout.css carries the
 * arithmetic — so the row has two switches, 1080 and 900, and both are checked
 * in e2e/gallery.work.spec.ts against the only rows this rig can produce. A
 * fourth entry in this list would report "there is no api here" and call it a
 * missing switch.
 */
export const WORK_SWITCHES = [1080, 900, 720] as const;

/** `/about`. */
/**
 * The privacy page. H12b — the eighth page with a spec of its own.
 *
 * ONE OF TWO LEGAL ROUTES, and until H12c the only one that existed: `/imprint`
 * was the `[SOON]` stub, and there was deliberately no constant for it here
 * because a constant naming a page nobody has written is a promise this file
 * cannot keep. It names one now.
 */
export const PRIVACY = "/privacy";

/**
 * Where the Legal sheet draws `/privacy`: 1440 and 390.
 *
 * TWO FRAMES AND NO THIRD, and the Intermediate Widths sheet says so by name
 * rather than by omission — Legal is in its list of pages with nothing to
 * decide: "Fliesstext, Blog, About, Contact und Legal fliessen, dort ist nichts
 * zu entscheiden." The one fixed column this page has, the 380px jump rail, is
 * drawn at 1440 and gone below 1080, which is a switch layout.css already owns
 * rather than a frame the sheet still owes.
 */
export const PRIVACY_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * The switches this page answers to.
 *
 * 1080 is where the hero and the body stop being two columns and the jump rail
 * goes away — `.cs-prob`'s switch, taken whole rather than measured again. 900
 * is the chrome's (ADR 0044) and this page inherits it like every other. 720 is
 * the display step falling to 34.
 *
 * NO 560: `.col`'s gutter change is layout.sweep.spec.ts's to prove, once, for
 * every page rather than once per page.
 */
export const PRIVACY_SWITCHES = [1080, 900, 720] as const;

/**
 * The imprint. H12c — the ninth page with a spec of its own, and the last route
 * on this site that was a stub.
 */
export const IMPRINT = "/imprint";

/**
 * Where the Legal sheet draws `/imprint`: 1440 and 390.
 *
 * TWO FRAMES, AND THE SECOND ONE IS NOT A DRAWING OF THIS PAGE. Artboard 1a is
 * the imprint at 1440. At 390 the sheet has no frame of its own for it: 1c is a
 * single phone screen captioned "Privacy mit Readout, Imprint darunter", where
 * the imprint follows the privacy text behind a rule as an `<h2>` section. It is
 * still the only 390 drawing there is, so it is measured as one — and three of
 * the oracle's readings there carry the `imprint-drawn-as-a-section` divergence,
 * which says exactly this once instead of three times.
 */
export const IMPRINT_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * The switches this page answers to, and they are `/privacy`'s exactly.
 *
 * 1080 is where the body stops being two columns and the jump rail goes away —
 * `.cs-prob`'s switch, taken whole rather than measured again. 900 is the
 * chrome's (ADR 0044). 720 is the display step falling to 34, and since H12c it
 * is also where the operator's label column stops standing beside its value:
 * one width, two things, no new breakpoint.
 *
 * THE PAGE HAS NO HERO SWITCH, which is the one difference from `/privacy` and
 * is not an omission. `/privacy` puts a readout panel beside its headline;
 * nothing stands beside this one, so its head is `.lg-head` and has no columns
 * to lose.
 */
export const IMPRINT_SWITCHES = [1080, 900, 720] as const;

export const ABOUT = "/about";

/**
 * The widths a sheet draws ABOUT at. TWO, like the homepage and unlike the
 * other two pages — and here it is not an omission the Intermediate Widths
 * sheet leaves unexplained but one it states: "Fliesstext, Blog, About,
 * Contact und Legal fliessen, dort ist nichts zu entscheiden." The 1024 frame
 * exists for pages with a fixed column to rebuild; this page has none.
 */
export const ABOUT_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * Where `/about` changes shape. TWO OF THE FOUR, and unlike `/work` neither
 * absence is a fact about the rig — this page reads no endpoint, so everything
 * it draws is in the document at every width.
 *
 * 1080 is `.hero`, which this page inherits rather than declares: layout.css
 * has carried one hero row since G1, and H3 deleted the second geometry it was
 * handed rather than keep a rule nobody could reach.
 *
 * 900 IS THIS PAGE'S OWN AND IT WAS DERIVED, NOT DRAWN. The sheet draws four
 * tiles at 1440 and two at 390 and says nothing about where they swap; the
 * build draws six and three since U4, and layout.css carries both the
 * divergence and the arithmetic. The principle grid takes the same switch,
 * which the same comment argues for rather than assumes — and since U4 it is
 * the principle grid that the argument rests on, because the tile grid stopped
 * needing this width when its tiles stopped carrying prose. The number did not
 * move; the reason under it did, and layout.css says so rather than leaving a
 * figure nobody can re-derive.
 *
 * 720 is the display step, K-08 — `h1` goes 62 to 34, which the sheet draws at
 * both of its widths.
 *
 * 560 IS NOT HERE AND NOTHING ON THIS PAGE ANSWERS TO IT. `.col` narrows its
 * margin there for every page at once, and layout.sweep.spec.ts checks that
 * once against the sheet's table rather than eleven times.
 */
export const ABOUT_SWITCHES = [1080, 900, 720] as const;

/**
 * The widths a sheet draws the 404 at. TWO, and the Intermediate Widths sheet
 * names this page in the same sentence it names four others: "Blog-Index,
 * Beitrag, About, Contact, Legal und 404 fließen — dort gibt es keine feste
 * Spalte und nichts zu entscheiden."
 *
 * THE SENTENCE IS HALF WRONG ABOUT THIS PAGE, and the half that is wrong does
 * not change the answer. Artboard `1a` very much draws a fixed column — the
 * router trace stands in `grid-template-columns:1fr 420px` — so "keine feste
 * Spalte" is not a reading of this drawing. What the sentence decides is
 * whether a 1024 frame was owed, and the answer holds either way: `.nf-main`
 * takes the shared 1080 switch layout.css has carried since G1, the switch H10a
 * put it on, so there was never a rebuild for a third artboard to annotate.
 */
export const NOT_FOUND_DRAWN_WIDTHS = [1440, 390] as const;

/**
 * Where the 404 changes shape. TWO OF THE FOUR — and the ABSENCE IS THE
 * MEASUREMENT here, in a way it is on no other page.
 *
 * EVERY OTHER PAGE HAS 900, and 900 is the chrome: `["button", "chromeHead",
 * "nav"]` is the same triple in home, work, about and blog-index. This page has
 * no chrome to switch. `app/global-not-found.tsx` renders outside every layout,
 * `SiteHeader` and `SiteFooter` read `next/root-params`, and there is no route
 * here to read a parameter from — so the header simply is not in the document
 * at any width. ADR 0044's objection to an error page without a footer has been
 * written down twice; this is the first line that MEASURES it. The day the
 * chrome arrives, this list grows a 900 and the sweep says so before anyone
 * remembers to look.
 *
 * 1080 is `.nf-main`, which this page inherits rather than declares — it joined
 * `.hero, .cs-spec, .cs-prob, .cs-arch` in layout.css's single-column rule in
 * H10a rather than taking a value of its own. `.cs-arch` left that list in U6
 * and the rule is the same rule; a list quoted as it stood on a day is not wrong
 * when the day passes.
 *
 * 720 carries SEVEN components since H10b, which is what a switch is for. The
 * display step falls 108 → 58 (`--t-disp-58`, #247); REPLAY GLITCH goes away,
 * because artboard `1b` draws no third control; the two ways out stack full
 * width; the route list becomes one column; and three page-local type sizes —
 * status, lede and log — take the step that artboard draws. Not one of the
 * seven asked for an edge of its own.
 *
 * 560 IS NOT HERE for the reason it is absent from `/about` and `/work`: `.col`
 * narrows its margin there for every page at once, and layout.sweep.spec.ts
 * checks that once rather than eleven times.
 */
export const NOT_FOUND_SWITCHES = [1080, 720] as const;

/**
 * Where the 500 changes shape, measured on both of its documents in H13b.
 *
 * ONE EDGE, AND IT IS THE CHROME'S. The H13a backlog expected three — 1080,
 * 900, 720 — by analogy with pages that have a two-column row and a display
 * step. This page has neither: error.css draws no grid, and `.er-head` sets its
 * own size, so layout.css's bare `h1` step to 34 at 720 never reaches it. What
 * is left is `["button", "chromeHead", "nav"]`, the same triple every page with
 * a header has. Whether the headline should take the 720 step is a design
 * question the State Language sheet does not answer; backlog.md, H13b.
 */
export const ERROR_SWITCHES = [900] as const;

/** And none at all where the chrome is the part that failed. */
export const ROOT_ERROR_SWITCHES = [] as const;
