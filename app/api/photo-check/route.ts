import { createHash } from "node:crypto";
import { generateText } from "ai";
import { model } from "@/lib/ai";
import { allow } from "@/lib/limits";

const FOODS = ["pork-pie", "blue-stilton", "melton-hunt-cake", "red-leicester"] as const;
const MAX_BYTES = 2 * 1024 * 1024;

const PROMPT = `You identify British foods in photos. Reply with JSON only, no other text:
{"seen": "a few words describing what the photo shows", "food": one of ${JSON.stringify([...FOODS, "none"])}, "confidence": number from 0 to 1 for how sure you are of your food answer}
pork-pie = Melton Mowbray style pork pie (bow-sided, hand-raised pastry).
blue-stilton = blue cheese with blue veins.
melton-hunt-cake = rich fruit cake.
red-leicester = orange hard cheese.
Use "none" if the photo is not clearly one of these.`;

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
      maxOutputTokens: 100,
      temperature: 0,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            { type: "image", image: bytes, mediaType: "image/jpeg" },
          ],
        },
      ],
    });
    const match = text.match(/\{[\s\S]*\}/);
    const parsed = match ? JSON.parse(match[0]) : {};
    const food = FOODS.includes(parsed.food) ? parsed.food : "none";
    const confidence = typeof parsed.confidence === "number" ? parsed.confidence : 0;
    return Response.json({ seen: typeof parsed.seen === "string" ? parsed.seen.slice(0, 80) : "", food: confidence < 0.6 ? "none" : food, confidence, raw: text.slice(0, 300) });
  } catch (e) {
    console.error("photo-check failed", e instanceof Error ? e.name : "error");
    return Response.json({ error: "model", message: "Sorry, the photo check is not working. Please try again." }, { status: 502 });
  }
}
