"use client";

// The 500, and it renders INSIDE the chrome — which is the whole reason this
// file exists beside app/global-error.tsx rather than instead of it.
//
// `error.js` "wraps loading.js, not-found.js, page.js, and nested layout.js
// files … It does NOT wrap the layout.js … above it in the same segment"
// (error.md). This file is a sibling of app/[lang]/layout.tsx, so it renders as
// that layout's child: the real SiteHeader, the real SiteFooter, and with them
// the real way to PRIVACY and IMPRINT. ADR 0044 asked for exactly that and the
// 404 could not give it — app/global-not-found.tsx renders outside every
// layout and hand-copies one footer row instead (#358). This page copies
// nothing.
//
// MEASURED, NOT ASSUMED. In a production build, with the drill open: the bytes
// carry `<html lang="en">`, `<header>` and `<footer>`, and
// `document.documentElement.id` is NOT `__next_error__`. The failure took the
// Suspense hole it happened in and nothing else.
//
// WHAT IS NOT IN THE BYTES IS THIS FILE. React's server renderer has no error
// boundaries at all — `getDerivedStateFromError` does not appear once in
// react-dom-server.node.production.js, and Next's own boundary
// (client/components/error-boundary.js) is a class component built on it. So
// this page exists after hydration or not at all, and a visitor without
// JavaScript sees the shell without the hole filled. That is a property of the
// framework, written down rather than hidden. ADR 0078.
//
// `retry`, NOT `reset`. The prop became stable in 16.3.0 (error.md, Version
// History) and `reset` is now the documented exception: it clears the error
// without re-fetching, which on this page would re-render the same failure and
// call it a recovery.

import { Suspense, lazy } from "react";

// Lazy because Next puts this file and app/global-error.tsx on every page, and
// a static import in both ships the same body twice. The price is one request
// when something fails. If that one fails too, the error climbs to
// global-error, which carries the body statically (ADR 0050, addendum of
// 27.12.2026).
const RenderFailed = lazy(async () => ({
  default: (await import("@/components/errors/RenderFailed")).RenderFailed,
}));

export default function RenderError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <Suspense fallback={null}>
      <RenderFailed error={error} retry={retry} scope="segment" />
    </Suspense>
  );
}
