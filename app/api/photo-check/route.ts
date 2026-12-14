import { createHash } from "node:crypto";
import { generateText } from "ai";
import { FOOD_IDS, MIN_CONFIDENCE, PHOTO_PROMPT, model, type PhotoFood } from "@/lib/ai";
import { allow } from "@/lib/limits";

const MAX_BYTES = 2 * 1024 * 1024;

// The photo is held in memory for this one request only. It is never stored or logged.
export async function POST(req: Request) {
  // CloudFront sets this header itself, so a visitor cannot fake it (x-forwarded-for can be faked).
  // Format: "1.2.3.4:5678" or "[2001:db8::1]:5678".
  const viewer = req.headers.get("cloudfront-viewer-address") ?? "unknown";
  const ip = viewer.slice(0, viewer.lastIndexOf(":") > 0 ? viewer.lastIndexOf(":") : undefined);
  const salt = new Date().toISOString().slice(0, 10);
  const visitor = createHash("sha256").update(`${salt}:${ip}`).digest("hex");
  let ok = false;
  try {
    ok = await allow(visitor);
  } catch {
    return Response.json({ error: "limit-check", message: "Sorry, the photo check is not working. Please try again." }, { status: 503 });
  }
  if (!ok) {
    return Response.json({ error: "limit", message: "Today's photo checks are used up. Please come back tomorrow." }, { status: 429 });
  }

  const bytes = new Uint8Array(await req.arrayBuffer());
  if (bytes.length === 0 || bytes.length > MAX_BYTES) {
    return Response.json({ error: "size", message: "That photo could not be read. Please try another." }, { status: 400 });
  }

  try {
    const { text } = await generateText({
      model,
      maxOutputTokens: 60,
      temperature: 0,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PHOTO_PROMPT },
            { type: "image", image: bytes, mediaType: "image/jpeg" },
          ],
        },
      ],
    });
    // Ignore any text around the JSON. Anything unexpected counts as "none".
    let parsed: { food?: unknown; confidence?: unknown } = {};
    try {
      const match = text.match(/\{[\s\S]*\}/);
      parsed = match ? JSON.parse(match[0]) : {};
    } catch {
      parsed = {};
    }
    const confidence =
      typeof parsed.confidence === "number" && parsed.confidence >= 0 && parsed.confidence <= 1 ? parsed.confidence : 0;
    const named = (FOOD_IDS as readonly unknown[]).includes(parsed.food) ? (parsed.food as PhotoFood) : "none";
    const food: PhotoFood = confidence < MIN_CONFIDENCE ? "none" : named;
    return Response.json({ food, confidence });
  } catch (e) {
    console.error("photo-check failed", e instanceof Error ? e.name : "error");
    return Response.json({ error: "model", message: "Sorry, the photo check is not working. Please try again." }, { status: 502 });
  }
}
