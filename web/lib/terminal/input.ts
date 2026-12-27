// What the page needs before anybody types. The session behind it is fetched
// when the input is first focused, so nothing here may import from session.ts.

export const PROMPT = "tim@vps:~$";
export const INPUT_MAX = 200;
export const TERMINAL_INPUT_ID = "terminal-input";

export function clip(raw: string): string {
  return raw.slice(0, INPUT_MAX);
}
