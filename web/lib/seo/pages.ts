// Which routes exist, which of them have something to say today, and the one
// call a page makes to get all of its metadata.
//
// WHY A TABLE AND NOT SEVEN LITERALS. Until now each stub carried
// `robots: { index: false }` in its own file, with the reason next to it. That
// reads well and has one defect: `sitemap.ts` needs the same answer, and a
// sitemap that lists a `noindex` URL contradicts the page it is pointing at.
// Two copies of "is this page ready" drift the moment a stage-H phase fills one
// page and forgets the other list. So the boolean lives here once, and the H
// phase flips it in one place — the metadata and the sitemap follow together.
//
// THIS IS THE OPPOSITE OF lib/chrome.ts's RULE, on purpose, and the difference
// is worth naming. There, a transcribed table is an oracle in the test and the
// implementation is not allowed to import it. Here there is no oracle: nothing
// outside this repository knows which of our own pages are finished. The value
// is not a fact to be checked against a sheet, it is a decision we make, and a
// decision belongs in one place.
//
// NOT A ROUTER. `app/[lang]/` decides which addresses exist; this file only
// says what the ones that exist claim about themselves. The two are held
// together by pages.test.ts, which refuses a NAV entry that is not listed here.

import type { Metadata } from "next";

import { caseStudyPaths } from "../../content/case-studies/index.ts";
import { hasLog, postPath, postsOrNull, type PostRead } from "../content/posts.ts";
import { alternatesFor } from "../i18n/alternates.ts";
import { navLabels, resolveMessages, siteDescription } from "../i18n/messages.ts";
import { type Locale, localeHref } from "../i18n/routes.ts";
import { AUTHOR, SITE_DESCRIPTION, SITE_NAME } from "../site.ts";

/** The seven routes, language-free, in the order README's route table lists
 *  them.
 *
 *  `indexable` is "does this page say anything yet", not "is it allowed to
 *  exist". Every one of the seven says something as of H12c, and until this
 *  phase one did not: a crawler that found `IMPRINT [SOON]` would have filed
 *  that away as what this site has to say on the subject and taken a while to
 *  be talked out of it. The phase named in each comment fills the page and
 *  flips the boolean in the same commit — H6 did it for `/work`, H7 for
 *  `/about`, H8 for `/contact`, H9b for `/blog`, H12b for `/privacy` and H12c
 *  for `/imprint` — and every time app/sitemap.ts picked the page up out of
 *  this boolean with no edit of its own.
 *
 *  THE TWO LEGAL ROUTES FLIPPED ONE PHASE APART, which looked like half a job
 *  and was the same decision this table had taken twice before. The boolean is
 *  per row precisely so that a page with something to say can say it while its
 *  neighbour is still a shell: a case study was indexable before `/work` was,
 *  and the log entries before `/blog` was. A privacy page waiting on an imprint
 *  would have been a privacy page nobody could find, and H8 had owed a visitor
 *  that page since the day a form appeared on this site.
 *
 *  THE LIST IS NOW WHOLE, and that is worth one sentence rather than a
 *  celebration: the next row added to this table starts at `false` again, and
 *  the phase that fills it is named in the comment beside it before it is
 *  written. Nothing on this site starts being indexed because somebody forgot
 *  to decide. */
function fixedPages(hasEntries: boolean): readonly PageEntry[] {
  return [
    { path: "/", indexable: true },
    { path: "/work", indexable: true },
    // THE ONE ROW THAT IS DERIVED, AND U2 IS WHY. Every other boolean here was
    // written by the phase that filled the page; this one is read off the
    // directory, because `/blog` says exactly as much as the log holds. With no
    // entries the index is a heading, a counter reading zero and a way back to
    // `/work` — true, worth serving to somebody who kept the bookmark, and
    // nothing a crawler should file away as what this site has to say about
    // writing. The row goes back to `true` the day Tim writes the first entry,
    // and app/sitemap.ts follows without an edit, which is the whole reason
    // there is one table. ADR 0079.
    { path: "/blog", indexable: hasEntries }, // filled by H9b, gated by U2
    { path: "/about", indexable: true }, // filled by H7
    { path: "/contact", indexable: true }, // filled by H8
    { path: "/imprint", indexable: true }, // filled by H12c
    { path: "/privacy", indexable: true }, // filled by H12b
  ];
}

export interface PageEntry {
  readonly path: string;
  readonly indexable: boolean;
}

/**
 * The seven fixed routes, one row per case study, and one per log entry.
 *
 * H1 IS WHERE THIS TABLE STOPPED BEING SEVEN LITERALS, and the alternative was
 * worse than the shape change. `/work/<slug>` is one address per system, so the
 * literals cannot be written out without writing the slug twice — once here and
 * once in content/case-studies — and the second copy is the one that would be
 * forgotten. The registry is therefore the source, and this table reads it.
 *
 * A CASE STUDY WAS INDEXABLE BEFORE `/work` WAS, which looked backwards for
 * five phases and was not: `/work` was the `[SOON]` stub until H6, and a
 * crawler that read it would have filed `WORK [SOON]` as what this site has to
 * say about its work. The case study had something to say, so it said it. The
 * two flipped independently because the boolean is per row, and H6 flipped the
 * second of them — app/sitemap.ts picked the page up out of the same boolean
 * with no edit, which is the whole reason there is one table and not two.
 *
 * H9a REPEATED THAT ASYMMETRY DELIBERATELY AND H9b HAS CLOSED IT. For one phase
 * the entries were indexable while `/blog` stayed the `[SOON]` stub, for the
 * reason above word for word: the entries had something to say and the stub did
 * not. The index says something now, so the row is `true` and the sitemap picked
 * it up without an edit — which is the whole point of there being one table.
 *
 * AND U2 TURNED THE TABLE INTO A BUILDER, for the one row that stopped being a
 * decision. `/blog` says as much as the log holds, so its boolean is read rather
 * than written — and a builder is the only shape that can be asked the question
 * twice, which is what makes both of U2's cases testable without a disk.
 *
 * THE POST ROWS COME FROM THE FILESYSTEM AND THE CASE-STUDY ROWS DO NOT, which
 * is the one wrinkle worth naming. The read happens once, below, and is passed
 * in; it answers `null` rather than throwing when the directory cannot be read,
 * because this table is imported by every page and a log that could not be
 * listed must not be able to take the homepage down with it. `hasLog` counts
 * that `null` as a log for the same reason — the failure belongs on the page
 * that reports it, not in a row that quietly disappears.
 */
export function pagesFor(read: PostRead | null): readonly PageEntry[] {
  return [
    ...fixedPages(hasLog(read)),
    ...caseStudyPaths().map((path) => ({ path, indexable: true })),
    ...(read?.posts ?? []).map((post) => ({ path: postPath(post), indexable: true })),
  ];
}

/**
 * The table, built once against the directory this image holds.
 *
 * A BUILDER WITH A MODULE VALUE BESIDE IT, AND NOT ONE EXPRESSION, because only
 * a builder can be asked the question twice. `pagesFor(anEmptyRead)` and
 * `pagesFor(aReadWithOneEntry)` are the broken case and the good case of U2's
 * whole gate, in one function, without a test having to touch a disk or a page
 * having to import anything new.
 *
 * IT STILL MUST NOT THROW. Every page imports this module, so a read that failed
 * has to come back as `null` and be counted as a log (see `hasLog`) rather than
 * take the site down because a directory could not be listed.
 */
export const PAGES: readonly PageEntry[] = pagesFor(postsOrNull());

/** The image every page points at, and the feed every page announces. Both are
 *  route handlers at the root, outside `app/[lang]/` — lib/i18n/routes.ts says
 *  why: the canonical redirect must not be able to reach them. */
const OG_IMAGE = "/og.png";
const FEED = "/feed.xml";

/** The alt text for the social image. It describes what the image SAYS, not
 *  what it looks like — a reader who gets the alt instead of the picture is
 *  owed the sentence, not a description of the typography.
 *
 *  AND THAT IS WHY IT STAYS ENGLISH WHILE THE TWO DESCRIPTIONS BELOW DO NOT.
 *  #431 translated the sentence this site says about itself; this line is not
 *  that sentence, it is a transcription of a picture. `/og.png` is one route
 *  handler at the root (app/og.png/route.tsx), it draws the English words at
 *  build time, and it has no language to take — lib/i18n/routes.ts keeps it
 *  out of the language tree on purpose. A German alt would claim the picture
 *  says German. The real fix is a card per language, at which point this
 *  follows for free; until then the transcription is honest and the
 *  divergence is this comment rather than an oversight. */
const OG_ALT = `${SITE_NAME} — ${SITE_DESCRIPTION}`;

function entryFor(path: string): PageEntry {
  const entry = PAGES.find((page) => page.path === path);
  // A path this table does not know is a page that was added without deciding
  // whether it may be indexed. Returning something harmless here would ship
  // that omission as a default; the build stops instead.
  if (entry === undefined) throw new Error(`no page entry for: ${path}`);
  return entry;
}

/**
 * The `<title>`: the word the menu or the footer already uses for the page, so
 * no title has to be translated on its own. The homepage is the site's name.
 *
 * The words are drawn in capitals there. In a tab or a bookmark they are read as
 * a label, so they are set in sentence case here.
 */
function pageTitle(locale: Locale, path: string): string {
  if (path === "/") return SITE_NAME;

  const { messages } = resolveMessages(locale);
  const nav = navLabels(messages);
  const words: Record<string, string | undefined> = {
    work: nav.work,
    blog: nav.log,
    about: nav.about,
    contact: nav.contact,
    imprint: messages.imprint,
    privacy: messages.privacy,
  };
  const [section, ...rest] = path.slice(1).split("/");
  const word = words[section];
  if (word === undefined) throw new Error(`no page title for: ${path}`);

  const label = word[0] + word.slice(1).toLowerCase();
  return `${[label, ...rest].join(": ")} — ${SITE_NAME}`;
}

/** Every route that may appear in `sitemap.xml`, language-free. */
export function indexablePaths(): readonly string[] {
  return PAGES.filter((page) => page.indexable).map((page) => page.path);
}

/**
 * Everything a page has to say to a machine: its title, the canonical URL, the four
 * `hreflang` links, the feed, and the social card — plus the refusal, while the
 * page is still a stub.
 *
 * IT RETURNS THE WHOLE `alternates` OBJECT, AND IT HAS TO. Next merges metadata
 * from layout and page FLAT: a page that sets `alternates` replaces the
 * layout's rather than extending it, and the same holds for `openGraph`
 * (generate-metadata.md:1405-1418 — a page setting only `title` still emits the
 * layout's `og:title`). So the feed link cannot live in the layout next to
 * `metadataBase`; it would be silently dropped by every page that names its own
 * canonical, which is all of them.
 *
 * NO `og:locale`. The format is `language_TERRITORY`, and this site has no
 * territory to claim — `en_US` would be a guess and `en_GB` a different one.
 * The `hreflang` block already carries the language set, and it carries it in
 * the form a crawler acts on.
 */
export function seoFor(locale: Locale, path: string): Metadata {
  const { indexable } = entryFor(path);
  const url = localeHref(locale, path);
  const title = pageTitle(locale, path);
  const description = siteDescription(locale);

  return {
    title,
    alternates: {
      ...alternatesFor(locale, path),
      types: { "application/rss+xml": FEED },
    },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      url,
      // `title` AND `description` ARE REPEATED HERE, AND THEY HAVE TO BE. Next
      // does not derive `og:title` from `title`: its own example shows a page
      // setting `title: 'About'` and still emitting the layout's `og:title`
      // (generate-metadata.md:1405-1418). Left out, the card would carry no
      // title at all rather than falling back to the document's.
      title,
      description,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE],
    },
    // Present only while the page is a stub, so that it disappears together
    // with its reason rather than being carried as `index: true` noise.
    ...(indexable ? {} : { robots: { index: false } }),
  };
}

/**
 * A log entry's metadata: the site's card with the entry's words on it.
 *
 * WHY A SECOND FUNCTION AND NOT A FLAG ON THE FIRST. `seoFor` answers one
 * question — what does THIS SITE say about this address — and every page it
 * serves says the same three things with a different canonical. An entry says
 * something else: it has its own title, its own description, and two dates. A
 * boolean parameter would make one function do two jobs and leave the caller
 * reading the implementation to find out which.
 *
 * `type: "article"` AND THE TWO TIMES, because that is the difference a crawler
 * acts on: an article is dated and a website is not. `publishedTime` is the
 * frontmatter's own `published`; `modifiedTime` appears only when the entry
 * carries `updated`, which none does yet — the same absence sitemap.ts records,
 * for the same reason.
 *
 * THE IMAGE IS STILL THE SITE'S CARD. There is no per-entry image: nothing in
 * content/posts is a picture, and `next/og` generating one per entry is a phase
 * nobody has planned. A shared card is a true statement about a shared site; a
 * generated one that said something else would be the fourth place a title lives.
 *
 * THE DESCRIPTION IS THE DEK AND NOT THE SUMMARY, which is the opposite of what
 * lib/seo/feed.ts does and is deliberate. A feed reader shows a paragraph and a
 * search result shows about 160 characters — the dek is one line written to be
 * read alone, and the summary is three sentences that would be cut mid-clause.
 */
export function seoForPost(
  locale: Locale,
  path: string,
  entry: { title: string; deck: string; published: string; updated: string | null },
): Metadata {
  const base = seoFor(locale, path);

  return {
    ...base,
    title: entry.title,
    description: entry.deck,
    openGraph: {
      type: "article",
      siteName: SITE_NAME,
      url: localeHref(locale, path),
      title: entry.title,
      description: entry.deck,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: OG_ALT }],
      publishedTime: entry.published,
      ...(entry.updated === null ? {} : { modifiedTime: entry.updated }),
      authors: [AUTHOR.name],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.deck,
      images: [OG_IMAGE],
    },
  };
}
