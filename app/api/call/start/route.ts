import { takeQuota, visitorHash } from "@/lib/quota";
import { getCall } from "@/lib/call/script";
import { CALL_PER_DAY, CALL_PER_VISITOR, COME_BACK_TOMORROW } from "@/lib/call/limits";
import { signCallUrl } from "../sign";

// POST /api/call/start  body {callId, mode?: "voice" | "text"}
//   voice -> { url, expiresIn }  a signed WebSocket URL for one practice call
//   text  -> { mode: "text" }    the limit is counted, the call itself runs through /api/call/text
// At the limit: 429 { kind: "come-back-tomorrow", message }. Nothing about the call is stored (R32).
export async function POST(req: Request) {
  let body: { callId?: unknown; mode?: unknown } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  if (!getCall(body.callId)) {
    return Response.json({ error: "call", message: "Please choose a call first." }, { status: 400 });
  }
  const mode = body.mode === "text" ? "text" : "voice";

  let allowed = false;
  try {
    allowed = await takeQuota("call", visitorHash(req), CALL_PER_VISITOR, CALL_PER_DAY);
  } catch {
    return Response.json(
      { error: "limit-check", message: "Sorry, the practice call is not working just now. Please try again later." },
      { status: 503 },
    );
  }
  if (!allowed) {
    return Response.json(
      { error: "limit", kind: "come-back-tomorrow", message: COME_BACK_TOMORROW },
      { status: 429, headers: { "cache-control": "no-store" } },
    );
  }
  if (mode === "text") return Response.json({ mode: "text" }, { headers: { "cache-control": "no-store" } });

  try {
    const { url, expiresIn } = await signCallUrl();
    return Response.json({ mode: "voice", url, expiresIn }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json(
      { error: "call-start", message: "Sorry, the practice call is not working just now. Please try again later." },
      { status: 503 },
    );
  }
}
