import Link from "next/link";
import { usePathname } from "next/navigation";

import { ErrorPanel } from "@/components/state/ErrorPanel";
import { errorWordsFor } from "@/lib/errors/words";
import { localeHref, localeOf } from "@/lib/i18n/routes";

// The 500's body, shared by the two files that can render it:
// app/[lang]/error.tsx inside the chrome, and app/global-error.tsx when the
// chrome itself is what failed. Both are client components, so this one is
// too without saying so — it is only ever imported from them.

/**
 * What the browser recorded as the status of this document, or `undefined`.
 *
 * `undefined` rather than a fallback where the entry is missing or the field
 * unsupported: lib/state/lines.ts prints `— NO DATA` for it, which is the true
 * answer. A guess here would be the invented number this whole page is about.
 */
function measuredStatus(): number | undefined {
  if (typeof performance === "undefined") return undefined;

  const [navigation] = performance.getEntriesByType("navigation");
  const measured = (navigation as PerformanceNavigationTiming | undefined)?.responseStatus;

  return typeof measured === "number" && measured > 0 ? measured : undefined;
}

/** Which boundary caught the failure, and therefore how much of the page is left. */
export type FailedScope = "segment" | "root";

export function RenderFailed({
  error,
  retry,
  scope,
}: {
  error: Error & { digest?: string };
  retry: () => void;
  scope: FailedScope;
}) {
  // NO RETRY COUNTER, and that is measured rather than forgotten. STATE.05
  // draws `retry in 30s · 2/5` as the panel's third line, and none of those
  // three numbers exists here: nothing schedules the attempt, nothing caps it,
  // and the count itself does not survive — React remounts this boundary on
  // retry, so a `useState` starts over. ADR 0078 carries the whole reading and
  // the decision that closed #231.

  const locale = localeOf(usePathname());

  // THE WORDS ARE RESOLVED HERE AND NOWHERE ELSE, because this page has no
  // server parent to hand them in — the head of app/[lang]/error.tsx says why
  // that is a property of `error.js` rather than a shortcut. `lib/i18n/bundle.ts`
  // is the module that makes it affordable: it imports one type, so reading a
  // bundle from a client component costs the bundle and not three catalogues.
  const { value: words, resolved } = errorWordsFor(locale);

  // THE STATUS IS READ, NOT DECLARED. A hard-coded 500 would be wrong for most
  // failures here: under Cache Components a fault inside a streamed shell
  // arrives after the headers, and the response stays 200. Measured both ways
  // on the drill route.
  //
  // NO EFFECT AND NO STATE, and the licence for that is H13a's own finding:
  // React's server renderer has no error boundaries, so this component never
  // renders anywhere but a browser. There is no server pass to guard against
  // and nothing to synchronise afterwards — reading it during render is reading
  // it at the only moment that exists.
  const status = measuredStatus();

  return (
    // THE ATTRIBUTE IS THE FALLBACK, WRITTEN AS ONE LINE. `undefined` when the
    // sentences are in the route's own language — `getDictionary`'s idiom,
    // exactly — and `lang="en"` on `/fr`, where this bundle has no French and
    // the block says so itself rather than letting `<html lang="fr">` claim it.
    <section className="er" lang={resolved === locale ? undefined : resolved}>
      <h1 className="er-head">RENDER FAILED</h1>

      {/* The one sentence that differs, because it is a claim about how much
          of the page survived: inside the chrome everything around the hole is
          intact, and in the root nothing is. */}
      <p className="er-lede">{scope === "root" ? words.rootLede : words.lede}</p>

      {/* The page's one alert moment. STATE.05: "Rot nur hier — pro Seite ein
          Alert-Moment", and the footer's own state marks are not alerts, so
          this is the only `data-tone="alert"` in the document. */}
      <ErrorPanel
        source="web"
        status={status}
        statusText="render failed"
        digest={error.digest ?? null}
      />

      <p className="er-note">{words.digestNote}</p>
      <p className="er-note">{words.correlationNote}</p>

      <div className="er-actions">
        {/* A real button: it changes nothing about where you are. The same
            reasoning NotFoundHero gives for REPLAY GLITCH. */}
        <button
          type="button"
          className="btn"
          data-variant="primary"
          onClick={() => {
            retry();
          }}
        >
          {words.retry}
        </button>

        {/* An anchor wearing the button's clothes, because it navigates. */}
        <Link className="btn" data-variant="secondary" href={localeHref(locale, "/")}>
          {words.home}
        </Link>
      </div>
    </section>
  );
}
