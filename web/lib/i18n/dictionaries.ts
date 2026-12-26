// The one call a Server Component makes to find out what language it is in.
//
// PAGES CALL THIS, THE CHROME IS HANDED THE ANSWER. `next/root-params` lets every
// Server Component under `app/[lang]/` read the language without being passed it,
// and until H13c the header and the footer did. app/global-not-found.tsx draws
// the same chrome with no route to read a parameter from (#358), so SiteHeader,
// SiteFooter and FooterMeta take a `RouteDictionary` instead. ADR 0073.
//
// IT IS NOT FREE FOR CLIENT COMPONENTS, and that is the boundary this file
// draws. Root parameter getters do not run in Client Components, so LangMenu,
// NavLinks, MobileMenu and ThemeSwitch cannot call this — they take the handful
// of strings they need as props, and read the language off `usePathname()`,
// which after the rewrite is the address the visitor sees. Two readers, one
// answer: the root parameter and the first path segment are the same character.
//
// CALLING IT SEVERAL TIMES IN ONE RENDER IS FINE. There is no I/O behind it —
// one root-parameter read and a pure merge of two objects. It is a lookup, not
// a fetch, and it is deliberately not memoised: a cache here would be a second
// thing that can be wrong.

import { notFound } from "next/navigation";
import { lang } from "next/root-params";

import { type RouteDictionary, dictionaryFor } from "./messages.ts";
import { isLocale } from "./routes.ts";

export async function getDictionary(): Promise<RouteDictionary> {
  const value = await lang();

  // THIS IS THE ONLY THING STANDING BETWEEN `/es/about` AND AN ENGLISH PAGE AT
  // A SPANISH ADDRESS. `generateStaticParams` in the root layout names the
  // three languages, but under Cache Components it cannot be made exhaustive —
  // `dynamicParams = false` is refused there — so an unknown segment does reach
  // a component, and this is the component it reaches first. It is also what
  // narrows what next/root-params hands back to a `Locale`.
  //
  // AND SINCE G7 THAT VALUE CAN BE `undefined`. The gallery at /dev/components
  // is the first page outside `app/[lang]/`, so the root parameter is no longer
  // present on every route and the generated type says so. It never reaches
  // here undefined — this function is only called from inside the [lang] tree —
  // but the type is right and the guard absorbs it rather than asserting it
  // away.
  if (!isLocale(value)) notFound();

  return dictionaryFor(value);
}
