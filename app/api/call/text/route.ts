import { generateText } from "ai";
import { model } from "@/lib/ai";
import { takeQuota, visitorHash } from "@/lib/quota";
import { getCall, buildSystemPrompt } from "@/lib/call/script";
import { alreadyWarns, looksLikeSecret, PRACTICE_WARNING, redactSecrets } from "@/lib/call/guard";
import { COME_BACK_TOMORROW, MAX_PLAYER_TURNS, readTurns, TURN_PER_DAY, TURN_PER_VISITOR } from "@/lib/call/limits";

// POST /api/call/text  body {callId, turns:[{role:"caller"|"you", text}]}
//   -> { reply, ended }
// The typed version of the practice call (R33): same prompt, same digit guardrail, same limit
// (the call itself is counted by /api/call/start). The browser keeps the conversation; the server
// holds it in memory for this one request only. Nothing is stored or logged (R32).

const END = "[END]";
const TEXT_RULES =
  "\n- This call is by text message. Keep each reply to one or two short sentences, with no stage directions or brackets." +
  `\n- When the call is over, finish your last message with ${END}.`;
const KICKOFF = "[The player has picked up the phone. Say your opening line.]";

function fail(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

export async function POST(req: Request) {
  let body: { callId?: unknown; turns?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const call = getCall(body.callId);
  const turns = readTurns(body.turns);
  if (!call || !turns) return fail(400, "bad-request", "Sorry, that could not be read. Please try again.");

  // The opening line is fixed text from content/calls.json, so no model is needed.
  if (turns.length === 0) return Response.json({ reply: call.openingLine, ended: false });

  const last = turns[turns.length - 1];
  if (last.role !== "you") return fail(400, "bad-request", "Sorry, that could not be read. Please try again.");

  let ok = false;
  try {
    ok = await takeQuota("call-turn", visitorHash(req), TURN_PER_VISITOR, TURN_PER_DAY);
  } catch {
    return fail(503, "limit-check", "Sorry, the practice call is not working just now. Please try again.");
  }
  if (!ok) return Response.json({ error: "limit", kind: "come-back-tomorrow", message: COME_BACK_TOMORROW }, { status: 429 });

  // Guardrail (R29): numbers that look like a card, PIN or code never reach the model.
  if (looksLikeSecret(last.text)) return Response.json({ reply: PRACTICE_WARNING, ended: true, warned: true });

  const youTurns = turns.filter((t) => t.role === "you").length;

  const messages: Array<{ role: "user" | "assistant"; content: string }> = [
    { role: "user", content: KICKOFF },
    { role: "assistant", content: call.openingLine },
  ];
  for (const t of turns.slice(turns[0]?.role === "caller" ? 1 : 0)) {
    const role = t.role === "you" ? "user" : "assistant";
    const content = redactSecrets(t.text) || "...";
    const prev = messages[messages.length - 1];
    if (prev.role === role) prev.content += `\n${content}`;
    else messages.push({ role, content });
  }

  try {
    const { text } = await generateText({
      model,
      system: buildSystemPrompt(call) + TEXT_RULES,
      maxOutputTokens: 160,
      temperature: 0.7,
      messages,
    });
    let reply = text.trim();
    const ended = reply.includes(END) || youTurns >= MAX_PLAYER_TURNS;
    reply = reply.replaceAll(END, "").replace(/^\s*(?:caller|assistant)\s*:\s*/i, "").trim();
    // The model must never say digits that look like a number. If it does, say the warning instead.
    if (!reply || looksLikeSecret(reply)) return Response.json({ reply: PRACTICE_WARNING, ended: true, warned: true });
    return Response.json({ reply, ended, warned: alreadyWarns(reply) });
  } catch (e) {
    console.error("call text failed", e instanceof Error ? e.name : "error");
    return fail(502, "model", "Sorry, the caller did not answer. Please try again.");
  }
}
