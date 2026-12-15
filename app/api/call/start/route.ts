import { signCallUrl } from "../sign";

// POST /api/call/start -> { url, expiresIn } : a signed WebSocket URL for one practice call.
// Nothing about the call is stored (R32).
export async function POST() {
  // TODO(T8.3): check and count the call limits here (3 per visitor, 60 per day, key "call:")
  // with one Postgres function, like lib/limits.ts, before signing. Return 429 with a
  // friendly message at the limit (R35).
  try {
    const { url, expiresIn } = await signCallUrl();
    return Response.json({ url, expiresIn }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json(
      { error: "call-start", message: "Sorry, the practice call is not working just now. Please try again later." },
      { status: 503 },
    );
  }
}
