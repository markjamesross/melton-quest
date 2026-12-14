import messages from "../../content/messages.json";
import help from "../../content/help.json";
import type { GameMessage, HelpEntry } from "./messages";

// Compile-time check that the JSON matches the types.
export const typedMessages: GameMessage[] = messages as GameMessage[];
export const typedHelp: HelpEntry[] = help as HelpEntry[];

// Run-time check of ids and cross references.
const helpIds = new Set(typedHelp.map((h) => h.id));
const seen = new Set<string>();
for (const m of typedMessages) {
  if (seen.has(m.id)) throw new Error(`duplicate message id ${m.id}`);
  seen.add(m.id);
  for (const h of m.help) if (!helpIds.has(h)) throw new Error(`${m.id}: unknown help id ${h}`);
  if (m.isScam !== m.redFlags.length > 0) throw new Error(`${m.id}: red flags do not match isScam`);
}
