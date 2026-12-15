import calls from "../../content/calls.json";
import messages from "../../content/messages.json";
import help from "../../content/help.json";
import type { ScamCall } from "./calls";

// Compile-time check that the JSON matches the type.
export const typedCalls: ScamCall[] = calls as ScamCall[];

// Run-time check of ids and cross references.
const messageIds = new Set(messages.map((m) => m.id));
const helpIds = new Set(help.map((h) => h.id));
const seen = new Set<string>();
for (const c of typedCalls) {
  if (seen.has(c.id)) throw new Error(`duplicate call id ${c.id}`);
  seen.add(c.id);
  for (const l of c.lessonIds) if (!messageIds.has(l)) throw new Error(`${c.id}: unknown lesson id ${l}`);
  for (const h of c.helpIds) if (!helpIds.has(h)) throw new Error(`${c.id}: unknown help id ${h}`);
  if (c.escalation.length < 3 || c.escalation.length > 5) throw new Error(`${c.id}: escalation needs 3 to 5 lines`);
}
