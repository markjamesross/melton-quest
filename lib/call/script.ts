import callsJson from "@/content/calls.json";
import type { ScamCall } from "@/lib/types/calls";

const calls = callsJson as ScamCall[];

export function getCall(id: unknown): ScamCall | undefined {
  return typeof id === "string" ? calls.find((c) => c.id === id) : undefined;
}

const fill = (template: string, values: Record<string, string>) =>
  template.replace(/\{(\w+)\}/g, (whole, key: string) => values[key] ?? whole);

// Added to every call. The caller warns once and then ends the call, so the player never hears it twice.
const ONCE = "\n- Give the practice warning once only. After you have warned, say a short goodbye and stop. Never warn again.";

/** The caller's instructions: the call's template with its placeholders filled. Same fill as agents/scam-caller/agent.py. */
export function buildSystemPrompt(call: ScamCall): string {
  return (
    fill(call.systemPrompt, {
      callerName: call.callerName,
      organisation: call.organisation,
      voiceNote: call.voiceNote,
      openingLine: call.openingLine,
      goal: call.goal,
      tactics: call.tactics.join(", "),
      escalation: call.escalation.map((l) => `"${l}"`).join(" / "),
      forbidden: call.forbidden.join("; "),
    }) + ONCE
  );
}
