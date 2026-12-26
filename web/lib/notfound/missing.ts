// Which addresses look like a page and are not one, decided before the router.
//
// WHY THE PROXY HAS TO KNOW. `/blog/no-such-entry` matches `/blog/[slug]`, so the
// router calls it found and the page's own `notFound()` is the first thing to
// disagree. Next answers that through its error document: a 404 whose body is
// nothing but <script> and whose head has no stylesheet, because React renders no
// error boundary on the server. An address that matches NO route gets the
// designed page in the bytes instead. So the proxy sends the first kind down the
// second kind's path. #359, ADR 0073.
//
// The pages keep their `notFound()`. This file decides what a visitor sees; the
// gate in front of the data stays where the data is read.

import { stripLocale } from "../i18n/routes.ts";

export interface Registry {
  /** Every readable entry, or `null` when the directory could not be read. */
  readonly posts: () => readonly string[] | null;
  readonly studies: () => readonly string[];
}

/** The segment that turns a one-slug address into one no route matches. */
const UNMATCHED = "missing";

/**
 * The internal address to serve instead, or `null` when the router can be left
 * to answer. `internal` is the address inside the tree, language included.
 *
 * AN UNREADABLE LOG IS NOT AN EMPTY ONE. `null` from the registry means the
 * question could not be answered, and answering "missing" would take every
 * published entry down with one filesystem fault.
 */
export function missingTarget(internal: string, registry: Registry): string | null {
  const parts = stripLocale(internal).split("/").filter((part) => part.length > 0);
  if (parts.length !== 2) return null;

  const [section, slug] = parts;
  const known =
    section === "blog" ? registry.posts() : section === "work" ? registry.studies() : null;
  if (known === null || known.includes(slug)) return null;

  return `${internal.replace(/\/+$/, "")}/${UNMATCHED}`;
}
