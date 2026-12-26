// Inline and in the head for ThemeScript's reason: it has to run before the
// first paint. The nonce seam is ThemeScript's too, and L4 binds both. ADR 0084.

import { BOOT_SNIPPET } from "@/lib/boot";

export function BootScript({ nonce }: { nonce?: string }) {
  // A constant this repository wrote; no request, database or visitor reaches it.
  return <script nonce={nonce} dangerouslySetInnerHTML={{ __html: BOOT_SNIPPET }} />;
}
