import type { Metadata } from "next";

import { DEV_ERROR_ENV, errorDrillOpen } from "@/lib/errors/drill";

// The failure app/[lang]/error.tsx cannot catch.
//
// `error.js` does not wrap the layout beside it (error.md), so a fault in
// app/[lang]/layout.tsx goes past every boundary on this site and lands in
// app/global-error.tsx. Throwing from that layout on purpose would put a drill
// in front of every page; this is a second root layout instead, with nothing
// above it, so its failure takes exactly the path a real root-layout fault
// would. The gallery set the precedent in app/dev/layout.tsx. ADR 0078.
//
// THE MODE IS A PARAMETER FOR THE REASON THE OTHER DRILL GIVES: a parameter
// that was never baked is rendered on demand, and nothing else makes a layout
// render whole at request time under Cache Components.
//
// NO STYLES AND NO FONTS, and the second half was paid for. With
// `fontVariables` from app/fonts.ts on the <html> below, the build moved
// layout.css ahead of about.css and case.css on /about and fifteen width sweeps
// went red — a third root layout carrying `next/font` CSS reshuffled the shared
// chunks. Nothing here is ever drawn: it throws, or the page under it 404s.

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Error drill",
};

// What gets BAKED is decided at build time, and the rig builds with the drill
// open — so the one baked mode is deliberately one that never throws.
export function generateStaticParams() {
  return [{ mode: "closed" }];
}

export default async function DrillRoot({ children, params }: LayoutProps<"/drill/[mode]">) {
  const { mode } = await params;

  if (mode === "root" && errorDrillOpen(process.env.NODE_ENV, process.env[DEV_ERROR_ENV])) {
    throw new Error("H13 error drill (root): deliberate failure in a root layout, no upstream involved");
  }

  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
