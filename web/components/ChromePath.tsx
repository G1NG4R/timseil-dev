// 'use client' because it is a context: the chrome's leaves are client components
// and read the path in the browser, so the answer has to reach them there.
"use client";

import { usePathname } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";

import { UNRESOLVED } from "@/lib/chrome";

const ChromePath = createContext<string | null>(null);

/**
 * The chrome of a page that has no address of its own.
 *
 * WITHOUT THIS THE 404 DOES NOT HYDRATE. It is prerendered once, where
 * `usePathname()` answers `/_not-found`; in the browser the same hook answers
 * whatever was typed. On `/blog/no-such-entry` that turned LOG white and swapped
 * the short footer for the long one, so React gave up on the server's markup
 * (error 418) and drew the page a second time. ADR 0073.
 */
export function UnresolvedChrome({ children }: { children: ReactNode }) {
  return <ChromePath value={UNRESOLVED}>{children}</ChromePath>;
}

/** The path the chrome should answer for. Every chrome leaf asks this and not
 *  `usePathname()`. */
export function useChromePath(): string {
  const pathname = usePathname();
  return useContext(ChromePath) ?? pathname;
}
