// Scam Call Practice limits (R35). Counters live in public.take_quota (lib/quota.ts).
// 20 calls a day in total, not 60: the spike measured $36 to $99 a month at 60 a day, over the $25 app alert.
export const CALL_PER_VISITOR = 3;
export const CALL_PER_DAY = 20;
// Each reply in a text call, and each debrief, takes one of these. A call is at most about 14 replies.
export const TURN_PER_VISITOR = 80;
export const TURN_PER_DAY = 800;

export const COME_BACK_TOMORROW =
  "You have had today's practice calls. Please come back tomorrow for more. You can still play the Pie Shop game and check a message.";

export const MAX_PLAYER_TURNS = 12;
export const MAX_TURN_CHARS = 500;

export interface Turn {
  role: "caller" | "you";
  text: string;
}

/** Reads the turns a browser sends. Returns null if the shape is wrong. */
export function readTurns(raw: unknown): Turn[] | null {
  if (!Array.isArray(raw) || raw.length > 2 * MAX_PLAYER_TURNS + 2) return null;
  const out: Turn[] = [];
  for (const t of raw) {
    if (typeof t !== "object" || t === null) return null;
    const { role, text } = t as Record<string, unknown>;
    if ((role !== "caller" && role !== "you") || typeof text !== "string") return null;
    out.push({ role, text: text.trim().slice(0, MAX_TURN_CHARS) });
  }
  return out;
}
