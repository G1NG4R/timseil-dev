// The broken case first: a route nobody decided about.
//
// The defect this file guards is quiet. Every function here returns an object,
// and an object with a field missing looks exactly like an object with the
// field set to the harmless value — a page that forgot `noindex` is a page
// Google indexes, and nothing in the build says so.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";

import { NAV } from "../chrome.ts";
import { de } from "../i18n/messages/de.ts";
import { LOCALES } from "../i18n/routes.ts";
import { SITE_DESCRIPTION, SITE_NAME } from "../site.ts";
import { CASE_STUDIES, caseStudyPath } from "../../content/case-studies/index.ts";
import { postPath, type PostMeta, type PostRead } from "../content/posts.ts";
import { PAGES, indexablePaths, pagesFor, seoFor } from "./pages.ts";

/** The two reads this table is asked about, written rather than found: U2
 *  emptied web/content/posts/, so the good case has to be made here. */
const NO_ENTRIES: PostRead = { posts: [], skipped: [] };
const ENTRY: PostMeta = {
  slug: "001-a-slug",
  title: "A title",
  deck: "One line about it.",
  published: "2026-09-05",
  systemId: "timseil-dev",
  tags: ["ci-cd"],
  summary: "A paragraph for a stranger in a reader.",
  updated: null,
};
const ONE_ENTRY: PostRead = { posts: [ENTRY], skipped: [] };

// A page added to `app/[lang]/` without a line in PAGES has not been decided
// about, and the harmless-looking default is the wrong one: it would be
// indexable. The throw is the whole point of the table.
void test("a path the table does not know throws instead of guessing", () => {
  assert.throws(() => seoFor("en", "/shop"), /no page entry/);
  assert.throws(() => seoFor("en", "/about/"), /no page entry/);
});

// All seven routes say something as of H12c. It was one until H1, two until H6,
// three when `/work` itself stopped being a [SOON] stub in that same phase,
// four since H7 filled `/about`, five since H9b filled `/blog`, six since H12b
// filled `/privacy`, and seven since H12c filled `/imprint`.
//
// THE ORDER IS THE TABLE'S AND NOT ALPHABETICAL: `/about` sits where README's
// route table puts it, after `/blog`, so this list reads the way the file does.
// THIS TEST IS SUPPOSED TO GO RED WHEN A PHASE DOES ITS WORK, and it has seven
// times now: H1 for the case study, H6 for `/work`, H7 for `/about`, H8 for
// `/contact`, H9b for `/blog`, H12b for `/privacy`, H12c for `/imprint`. The
// list is the point — a page that starts being indexed without anybody writing
// the line here is a page that started being indexed by accident, and the next
// route this site adds starts at `false` like every one of these did.
void test("every fixed route and every case study is indexable, and nothing else is", () => {
  // H9a ADDED A SECOND VARIABLE-LENGTH TAIL, so the fixed head is asserted as a
  // list and the tail by the two tests below — one per content registry. Writing
  // twenty-one slugs out here would be a second copy of content/posts, and the
  // copy is the one that goes stale.
  //
  // AND SINCE U2 ONE OF THEM IS NOT FIXED. `/blog` says as much as the log
  // holds, so it is left out of this list and asserted in both of its states by
  // the test below. Everything else here is a decision a phase wrote down.
  const fixed = indexablePaths().filter(
    (path) => !path.startsWith("/blog/") && path !== "/blog",
  );
  assert.deepEqual(fixed, [
    "/",
    "/work",
    "/about",
    "/contact",
    "/imprint",
    "/privacy",
    "/work/timseil-dev",
  ]);
  assert.equal(seoFor("en", "/").robots, undefined);
  assert.equal(seoFor("en", "/work/timseil-dev").robots, undefined);
  assert.equal(seoFor("en", "/work").robots, undefined);
  assert.equal(seoFor("en", "/about").robots, undefined);
  assert.equal(seoFor("en", "/contact").robots, undefined);
  // H12b. The page H8 owed a visitor since the day a form appeared on this
  // site now exists, so it stops refusing crawlers. It is also the reason the
  // two legal routes flipped one phase apart rather than together: a privacy
  // page waiting on an imprint is a privacy page nobody can find.
  assert.equal(seoFor("en", "/privacy").robots, undefined);
  // H12c. The last stub on this site is gone, and with it the last
  // `robots: { index: false }` anybody had to write down. An imprint that no
  // crawler may index is an imprint that does not do the one job it has.
  assert.equal(seoFor("en", "/imprint").robots, undefined);
});

// The same drift the case-study test guards, one registry over: an entry that
// renders at an address the SEO table has never heard of. `entryFor` throws for
// an unknown path, so it would be a 500 on the post rather than a missing
// sitemap line.
void test("every log entry has a row, and every row says it may be indexed", () => {
  const known = new Map(pagesFor(ONE_ENTRY).map((page) => [page.path, page.indexable]));
  for (const post of ONE_ENTRY.posts) {
    const path = postPath(post);
    assert.ok(known.has(path), `no page entry for ${path}`);
    assert.equal(known.get(path), true, `${path} is written but not indexable`);
  }
});

// U2's gate, asked of the table that decides it. `/blog` is the one row here
// that is read rather than written, and these are its two states: a log with an
// entry says something and may be found, a log with none says nothing and asks
// not to be. `app/sitemap.ts` follows `indexablePaths()` without a line of its
// own, which is why this is the only place the question has to be asked.
void test("`/blog` is indexable exactly while the log holds an entry", () => {
  const empty = new Map(pagesFor(NO_ENTRIES).map((page) => [page.path, page.indexable]));
  const filled = new Map(pagesFor(ONE_ENTRY).map((page) => [page.path, page.indexable]));

  assert.equal(empty.get("/blog"), false);
  assert.equal(filled.get("/blog"), true);

  // The entry rows come and go with it, so the sitemap cannot list an address
  // nobody wrote — the failure ADR 0047 records from the other direction.
  assert.equal([...empty.keys()].filter((path) => path.startsWith("/blog/")).length, 0);
  assert.deepEqual(
    [...filled.keys()].filter((path) => path.startsWith("/blog/")),
    ["/blog/001-a-slug"],
  );
});

// A DIRECTORY THAT COULD NOT BE READ IS NOT AN EMPTY ONE. `postsOrNull` answers
// `null` for an image that shipped without its own content, and the table has to
// treat that as a fault rather than as a state of the log — otherwise `/blog`
// would quietly drop out of the sitemap on a broken deploy.
void test("a directory that could not be read leaves `/blog` alone", () => {
  const broken = new Map(pagesFor(null).map((page) => [page.path, page.indexable]));
  assert.equal(broken.get("/blog"), true);
});

// The drift this table was restructured to make impossible: a case study that
// renders at an address the SEO table has never heard of. `entryFor` throws for
// an unknown path, so the failure would be a 500 on the page rather than a
// missing sitemap line — loud, but only for whoever visits it first.
void test("every case study has a row, and every row says it may be indexed", () => {
  const known = new Map(PAGES.map((page) => [page.path, page.indexable]));
  for (const study of CASE_STUDIES) {
    const path = caseStudyPath(study);
    assert.ok(known.has(path), `no page entry for ${path}`);
    assert.equal(known.get(path), true, `${path} is written but not indexable`);
    assert.doesNotThrow(() => seoFor("en", path));
  }
});

// The drift that would be invisible from inside web/: a case study written for a
// system the api has never heard of. The page would 404 at the api, render its
// empty form, and the sitemap would go on advertising it — nothing red anywhere.
// seed.sql is the curated list of systems, so it is the file to hold this
// against; reading across the boundary is the same move og/tokens.ts makes when
// it parses tokens.css rather than keeping a copy.
void test("every case study names a system the seed actually creates", () => {
  const seed = readFileSync(
    join(import.meta.dirname, "..", "..", "..", "api", "internal", "seed", "seed.sql"),
    "utf8",
  );
  for (const study of CASE_STUDIES) {
    assert.match(seed, new RegExp(`\\('${study.slug}',`), `seed.sql has no system ${study.slug}`);
  }
});

// The slug travels into a URL, so it is held against the contract's own shape
// rather than trusted. A capital letter or a dot here would be a 404 from the
// api and a page nobody could reach — and the sitemap would still list it.
void test("a case study slug is a slug the api can be asked about", () => {
  for (const study of CASE_STUDIES) {
    assert.match(study.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, study.slug);
    assert.match(study.updatedAt, /^\d{4}-\d{2}-\d{2}$/, `${study.slug} has no real date`);
    assert.ok(!Number.isNaN(Date.parse(study.updatedAt)), `${study.slug}: ${study.updatedAt}`);
  }
});

void test("every stub refuses indexing, and says so in the metadata", () => {
  for (const { path, indexable } of PAGES) {
    if (indexable) continue;
    assert.deepEqual(seoFor("en", path).robots, { index: false }, path);
  }
});

// THE MERGE TRAP, AS A TEST. Next replaces `alternates` wholesale when a page
// sets it, so the feed link has to travel with the canonical rather than sit in
// the layout. If someone moves it back, six routes lose their feed link and the
// page still renders.
void test("the feed link rides along with the canonical, on every page", () => {
  for (const { path } of PAGES) {
    for (const locale of LOCALES) {
      const alternates = seoFor(locale, path).alternates;
      assert.ok(alternates, `${locale} ${path} has no alternates at all`);
      assert.ok(alternates.types, `${locale} ${path} announces no feed`);
      assert.ok(alternates.languages, `${locale} ${path} has no hreflang set`);

      assert.equal(alternates.types["application/rss+xml"], "/feed.xml", path);
      assert.ok(alternates.canonical, `${locale} ${path} has no canonical`);
      assert.ok(alternates.languages["x-default"], `${locale} ${path} has no x-default`);
    }
  }
});

// The canonical is the address the visitor typed, not the internal tree.
// `/en/about` is not an address — proxy.ts answers it with a 308 — so it must
// not appear in a canonical, an hreflang or an og:url.
void test("no metadata ever names the internal /en tree", () => {
  for (const { path } of PAGES) {
    for (const locale of LOCALES) {
      const meta = seoFor(locale, path);
      const seen = JSON.stringify(meta);
      assert.ok(!seen.includes('"/en'), `${locale} ${path} names /en somewhere`);
    }
  }
});

void test("the og url follows the language, and English keeps no prefix", () => {
  assert.equal(seoFor("en", "/about").openGraph?.url, "/about");
  assert.equal(seoFor("de", "/about").openGraph?.url, "/de/about");
  assert.equal(seoFor("fr", "/").openGraph?.url, "/fr");
});

// The social card has to exist on every route, because the one that gets shared
// is never the one you tested. The dimensions are asserted rather than assumed:
// a card without them is re-cropped by every network to its own taste.
//
// The alt text is transcribed here, not imported from pages.ts — the same rule
// chrome.test.ts states: a table the implementation reads is not an oracle, it
// is a second copy of the answer.
void test("every page carries a social image with its dimensions and an alt", () => {
  const expected = [
    {
      url: "/og.png",
      width: 1200,
      height: 630,
      alt: `${SITE_NAME} \u2014 ${SITE_DESCRIPTION}`,
    },
  ];
  for (const { path } of PAGES) {
    for (const locale of LOCALES) {
      // THE SAME ENGLISH ALT IN ALL THREE, and the divergence from the test
      // below it is the decision rather than an oversight: that one asserts
      // the three DESCRIPTIONS follow the language. This line transcribes a
      // picture, `/og.png` is one language-free route handler, and it draws
      // the English words. A German alt would claim the picture says German.
      // #431; pages.ts carries the reasoning next to OG_ALT.
      assert.deepEqual(seoFor(locale, path).openGraph?.images, expected, `${locale} ${path}`);
    }
  }
});

// THE CARD'S WORDS FOLLOW THE PAGE, THE CARD'S PICTURE DOES NOT — #431.
//
// Looping the table rather than naming one route is what keeps a route added
// later from missing this: a new row gets its descriptions asserted in three
// languages without anybody remembering to come back here.
//
// `fr` IS THE INTERESTING THIRD OF THIS LOOP. It is expected to equal the
// ENGLISH sentence, and no code in pages.ts arranges that — `resolveMessages`
// serves an incomplete language English whole, which is the same derivation
// that puts `lang="en"` on the blocks of `/fr`. The test asserts the delivered
// consequence, not the mechanism.
void test("the card speaks the language of the page it is on", () => {
  for (const { path } of PAGES) {
    for (const locale of LOCALES) {
      const expected = locale === "de" ? de.siteDescription : SITE_DESCRIPTION;
      const meta = seoFor(locale, path);

      assert.equal(meta.openGraph?.description, expected, `og ${locale} ${path}`);
      assert.equal(meta.twitter?.description, expected, `twitter ${locale} ${path}`);
    }
  }
});

// THE BROKEN CASE, STATED AS ITS OWN ASSERTION rather than left implicit in the
// loop above. A German sentence where `resolved` is `en` is the defect #431
// fixed, served at an address that declares another language. This goes red the
// day `languageComplete` answers `true` for a language nobody wrote.
void test("a German sentence never appears on a route that serves English", () => {
  assert.notEqual(seoFor("fr", "/").openGraph?.description, de.siteDescription);
  assert.notEqual(seoFor("fr", "/").twitter?.description, de.siteDescription);
  assert.notEqual(seoFor("en", "/").openGraph?.description, de.siteDescription);
});

// #553. A title is what a screen reader says first and all a tab or a bookmark
// shows. `/fr` serves English words, so its titles are the English ones.
void test("no two pages share a title, in any language", () => {
  for (const locale of LOCALES) {
    const titles = PAGES.map(({ path }) => seoFor(locale, path).title);
    assert.equal(new Set(titles).size, PAGES.length, `${locale}: ${JSON.stringify(titles)}`);
  }
});

void test("a title is the menu's word in the page's language, and the homepage's is the name", () => {
  const expected = {
    en: ["Work", "Log", "About", "Contact", "Imprint", "Privacy", "Work: timseil-dev"],
    de: ["Arbeit", "Log", "Über mich", "Kontakt", "Impressum", "Datenschutz", "Arbeit: timseil-dev"],
  };
  const paths = ["/work", "/blog", "/about", "/contact", "/imprint", "/privacy", "/work/timseil-dev"];

  for (const locale of LOCALES) {
    assert.equal(seoFor(locale, "/").title, "timseil.dev");
    const words = locale === "de" ? expected.de : expected.en;
    paths.forEach((path, index) => {
      assert.equal(seoFor(locale, path).title, `${words[index]} \u2014 timseil.dev`);
    });
  }
});

void test("the card carries the page's own title", () => {
  for (const { path } of PAGES) {
    for (const locale of LOCALES) {
      const meta = seoFor(locale, path);
      assert.equal(meta.openGraph?.title, meta.title, `og ${locale} ${path}`);
      assert.equal(meta.twitter?.title, meta.title, `twitter ${locale} ${path}`);
    }
  }
});

// The two tables are separate files and must not drift: a nav entry pointing at
// a route with no metadata decision is a link into an undecided page.
void test("every nav target is a page this table knows", () => {
  const known = new Set(PAGES.map((page) => page.path));
  for (const { href } of NAV) assert.ok(known.has(href), `NAV points at ${href}`);
});
