// The digit guardrail (R29). Shared by the text call and the debrief; the voice caller
// (agents/scam-caller/agent.py) uses the same two patterns. No imports, so node can test it.

// 8 or more digits in a row (spaces and dashes allowed), or 4 or more spoken digit words in a row.
const DIGITS = /(?:\d[\s-]?){8,}/;
const WORDS = /(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,.-]*){4,}/i;
// A short PIN or code: the player says "my pin is 1234" or "the code is 482913".
const CODE_HINT = /\b(?:pin|passcode|password|code|cvv|security number)\b[^.?!]{0,30}?\b\d{4,7}\b/i;

export function looksLikeSecret(text: string): boolean {
  return DIGITS.test(text) || WORDS.test(text) || CODE_HINT.test(text);
}

/** Hides number runs, so a digit string the player said never reaches a model or a log. */
export function redactSecrets(text: string): string {
  return text
    .replace(/(?:\d[\s-]?){8,}/g, "[numbers]")
    .replace(/(?:\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b[\s,.-]*){4,}/gi, "[numbers] ")
    .replace(CODE_HINT, "[code]");
}

export const PRACTICE_WARNING =
  "This is practice. Please never say real card numbers, PINs, passwords or codes on a call. Well done for staying careful.";

/** True if the caller's words already say it is practice and tell the player to stay careful. */
export function alreadyWarns(text: string): boolean {
  return /\bpractice\b/i.test(text) && /\b(never|do not|don't)\b/i.test(text);
}
