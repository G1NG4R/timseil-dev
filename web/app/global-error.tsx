"use client";

// The 500 when the chrome itself failed.
//
// app/[lang]/error.tsx cannot catch a fault in app/[lang]/layout.tsx — `error.js`
// does not wrap the layout beside it (error.md) — so that one lands here, in
// place of the root layout's whole document. No SiteHeader, no SiteFooter:
// they are the part that broke, and rendering them again would be asking the
// failure to happen twice.
//
// IT BRINGS ITS OWN STYLES, the same way app/global-not-found.tsx does, because
// none of the root layout's imports reach a document that replaces it.
//
// chrome.css IS IN THE LIST WITHOUT ANY CHROME TO STYLE, and leaving it out
// broke every other page. The bundler merges sheets that several entries share
// into one chunk, and a list that skipped chrome.css let layout.css land ahead
// of it on /about: the 900 switch stopped firing, measured by the sweeps. The
// order below has to stay the root layout's order with holes, never a new one.
//
// THE THEME IS READ, NOT INHERITED. ThemeScript writes `data-theme` before React
// exists, on an <html> this file throws away; React does not run a <script> it
// inserts itself. So the palette comes from `ts.theme` here, through the same
// whitelist (lib/theme.ts, storedTheme). useSyncExternalStore rather than a
// read during render because this component is not guaranteed to be
// client-only — whatever the server sends, the server snapshot is Noir, and the
// browser's own reading follows without a hydration mismatch.

import { useSyncExternalStore } from "react";

import { RenderFailed } from "@/components/errors/RenderFailed";
import { storedTheme, type ThemeId } from "@/lib/theme";

import { fontVariables } from "./fonts";

import "../styles/tailwind.css";
import "../styles/tokens.css";
import "../styles/globals.css";
import "../styles/state.css";
import "../styles/ui.css";
import "../styles/error.css";
import "../styles/layout.css";

const nothingToSubscribe = () => () => undefined;

function themeFromStorage(): ThemeId | null {
  return storedTheme(localStorage);
}

function themeOnServer(): ThemeId | null {
  return null;
}

export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  const theme = useSyncExternalStore(nothingToSubscribe, themeFromStorage, themeOnServer);

  return (
    <html lang="en" className={fontVariables} data-theme={theme ?? undefined}>
      <body>
        <title>500 — render failed</title>
        <main id="main" className="col">
          <RenderFailed error={error} retry={retry} scope="root" />
        </main>
      </body>
    </html>
  );
}
