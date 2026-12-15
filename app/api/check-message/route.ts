import { generateText } from "ai";
import { model } from "@/lib/ai";
import { matchLesson } from "@/lib/embeddings";
import { takeQuota, visitorHash } from "@/lib/quota";
import messagesJson from "@/content/messages.json";
import type { GameMessage } from "@/lib/types/messages";
import { MESSAGE_PROMPT, parseReply, type Verdict } from "./prompt";

const MAX_IMAGE_BYTES = 2 * 1024 * 1024;
const MAX_TEXT_CHARS = 6000;
const PER_VISITOR = 20;
const PER_DAY = 200;
// Cosine distance. About 0.3 to 0.4 is the same kind of message; 0.65 and up is unrelated (tuned in docs/model-test-message.md).
const MAX_LESSON_DISTANCE = 0.55;

const lessons = new Map((messagesJson as GameMessage[]).map((m) => [m.id, m]));

const GENERAL_HELP = ["help-take-five", "help-report-fraud"];

function fail(status: number, error: string, message: string) {
  return Response.json({ error, message }, { status });
}

function helpFor(verdict: Verdict, lesson: GameMessage | undefined): string[] {
  if (verdict === "ok") return ["help-take-five", "help-call-back"];
  const ids = [...(lesson?.help ?? []), ...GENERAL_HELP];
  return [...new Set(ids)].slice(0, 4);
}

// The message or photo is held in memory for this one request only.
// It is never stored, never logged, and no link or number in it is ever opened or rung.
export async function POST(req: Request) {
  let ok = false;
  try {
    ok = await takeQuota("msg", visitorHash(req), PER_VISITOR, PER_DAY);
  } catch {
    return fail(503, "limit-check", "Sorry, the message check is not working. Please try again.");
  }
  if (!ok) return fail(429, "limit", "Today's message checks are used up. Please come back tomorrow.");

  // Build the model input. Text arrives as JSON {text}; a photo arrives as a JPEG body.
  const type = (req.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  let userContent: Array<{ type: "text"; text: string } | { type: "image"; image: Uint8Array; mediaType: "image/jpeg" }>;
  if (type === "application/json") {
    let text = "";
    try {
      const body = (await req.json()) as { text?: unknown };
      text = typeof body.text === "string" ? body.text.trim() : "";
    } catch {
      text = "";
    }
    if (text.length === 0 || text.length > MAX_TEXT_CHARS) {
      return fail(400, "size", "That message could not be read. Please paste a shorter message.");
    }
    userContent = [{ type: "text", text: `${MESSAGE_PROMPT}\n\n<<<MESSAGE\n${text}\nMESSAGE>>>` }];
  } else if (type === "image/jpeg") {
    const bytes = new Uint8Array(await req.arrayBuffer());
    if (bytes.length === 0 || bytes.length > MAX_IMAGE_BYTES) {
      return fail(400, "size", "That photo could not be read. Please try another.");
    }
    userContent = [
      { type: "text", text: MESSAGE_PROMPT },
      { type: "image", image: bytes, mediaType: "image/jpeg" },
    ];
  } else {
    return fail(415, "type", "That could not be read. Please paste the message or choose a photo.");
  }

  try {
    const { text } = await generateText({
      model,
      maxOutputTokens: 500,
      temperature: 0,
      messages: [{ role: "user", content: userContent }],
    });
    const reply = parseReply(text);
    if (!reply) return fail(502, "model", "Sorry, I could not read that. Please try again.");

    if (!reply.isMessage) return Response.json({ kind: "notMessage", summary: reply.summary });

    // Find the closest Pie Shop lesson. If this fails, the verdict is still useful, so carry on without a lesson.
    let lesson: GameMessage | undefined;
    if (reply.verdict !== "ok") {
      try {
        const match = await matchLesson([reply.summary, ...reply.redFlags].join(" "));
        if (match && match.distance <= MAX_LESSON_DISTANCE) lesson = lessons.get(match.id);
      } catch {
        lesson = undefined;
      }
    }

    return Response.json({
      kind: "result",
      verdict: reply.verdict,
      redFlags: reply.redFlags,
      summary: reply.summary,
      helpIds: helpFor(reply.verdict, lesson),
      lesson: lesson ? { id: lesson.id, rule: lesson.rule } : null,
    });
  } catch (e) {
    // Log only the kind of error, never the message, the photo or the model's words.
    console.error("check-message failed", e instanceof Error ? e.name : "error");
    return fail(502, "model", "Sorry, the message check is not working. Please try again.");
  }
}
