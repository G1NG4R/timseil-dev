// Apart from theme.ts, which the browser downloads: this text already stands in
// the document.

import { THEME_IDS, THEME_KEY } from "./theme.ts";

/**
 * The anti-flash script, as the exact string the browser will run.
 *
 * A CONSTANT RATHER THAN A FUNCTION, on purpose: L4 needs a stable text to hang
 * a nonce or a hash on, and a text that is assembled per render can be neither.
 *
 * The whitelist is BUILT FROM `THEME_IDS` rather than written out beside it. A
 * second list would be a second place to add the eighth palette, and the one
 * that gets forgotten is always the one nobody looks at. styles are irrelevant
 * here: the script does one thing, before any of them apply.
 *
 * The `try` is not defensive dressing. Safari in private mode throws on the
 * getter itself, and a throw here happens before React exists to catch it — the
 * page would render with no theme and no error anyone can see.
 */
export const THEME_SNIPPET =
  `(function(){try{var t=localStorage.getItem(${JSON.stringify(THEME_KEY)});` +
  `if(${JSON.stringify([...THEME_IDS])}.indexOf(t)>-1)` +
  `document.documentElement.dataset.theme=t;}catch(e){}})();`;
