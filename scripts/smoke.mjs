// Signed-out smoke test. Plain node, no cookies, no auth, no dependencies.
// Usage: node scripts/smoke.mjs https://preview-l4rb--melton-quest.amplify.app
// It calls the live check-message route twice and call/start once, which use a little of the daily limits.
// It never opens the call WebSocket. Exit code 1 if any check fails.
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "").replace(/\/$/, "");
if (!/^https?:\/\//.test(base)) {
  console.error("Usage: node scripts/smoke.mjs <base-url>");
  process.exit(2);
}

const PAGES = ["/", "/shop", "/trail", "/room", "/photo-check", "/cards", "/check", "/call", "/credits", "/privacy"];
const images = JSON.parse(readFileSync(new URL("../content/images.json", import.meta.url), "utf8")).images;

let failed = 0;
function ok(cond, name, detail = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`);
  if (!cond) failed++;
}
async function get(path, init) {
  const t0 = Date.now();
  const res = await fetch(base + path, { redirect: "manual", ...init });
  return { res, ms: Date.now() - t0 };
}
const post = (path, body, type = "application/json") =>
  get(path, { method: "POST", headers: { "content-type": type }, body });

// 1. Pages
const html = {};
for (const p of PAGES) {
  const { res, ms } = await get(p);
  const text = await res.text();
  html[p] = text;
  ok(res.status === 200 && /<h1/.test(text), `page ${p}`, `${res.status} ${ms} ms ${text.length} bytes`);
}

// Server-rendered key content (works with JavaScript off)
ok(/Welcome/.test(html["/"]) && /Melton/.test(html["/"]), "home is server rendered (Welcome, Melton in HTML)");
ok(/Pie Shop/.test(html["/"]) && /Check a Message/.test(html["/"]), "home links to the parts in HTML");

// 2. Credits list every image
for (const img of images) {
  ok(html["/credits"].includes(img.src), `credits lists ${img.id}`);
}

// 3. Every image file loads
for (const img of images) {
  const { res } = await get(img.src);
  const bytes = (await res.arrayBuffer()).byteLength;
  ok(res.status === 200 && bytes > 0 && /image\//.test(res.headers.get("content-type") ?? ""), `image ${img.src}`, `${res.status} ${bytes} bytes`);
}

// 4. APIs
{
  const { res } = await post("/api/photo-check", "", "image/jpeg");
  ok(res.status === 400, "photo-check with empty body is 400", String(res.status));
}
{
  const scam = "URGENT: Your Barclaybank account is locked. Click http://secure-barclaybank-login.example/verify within 2 hours and enter your PIN and full card number or your account will be closed.";
  const { res } = await post("/api/check-message", JSON.stringify({ text: scam }));
  const j = await res.json().catch(() => ({}));
  ok(res.status === 200 && j.kind === "result" && j.verdict && j.verdict !== "ok", "check-message flags a made-up scam", `${res.status} verdict=${j.verdict}`);
}
{
  const friendly = "Hi Gran, just to say we are coming for tea on Sunday at 3. Mum is bringing the lemon cake. See you then, love Sam";
  const { res } = await post("/api/check-message", JSON.stringify({ text: friendly }));
  const j = await res.json().catch(() => ({}));
  ok(res.status === 200 && j.kind === "result" && j.verdict === "ok", "check-message says ok to a made-up friendly text", `${res.status} verdict=${j.verdict}`);
}
{
  const calls = JSON.parse(readFileSync(new URL("../content/calls.json", import.meta.url), "utf8"));
  const callId = (Array.isArray(calls) ? calls : calls.calls)[0].id;
  const { res } = await post("/api/call/start", JSON.stringify({ callId, mode: "voice" }));
  const j = await res.json().catch(() => ({}));
  ok(res.status === 200 && typeof j.url === "string" && j.url.startsWith("wss://"), "call/start returns a wss URL (not opened)", `${res.status} ${j.url ? "wss://…" : JSON.stringify(j).slice(0, 80)}`);
  ok(/no-store/.test(res.headers.get("cache-control") ?? ""), "call/start is no-store");
}

// 5. Map worker
{
  const { res } = await get("/maplibre/maplibre-gl-worker.mjs");
  const bytes = (await res.arrayBuffer()).byteLength;
  ok(res.status === 200 && bytes > 1000, "maplibre worker loads", `${res.status} ${bytes} bytes`);
}

// 6. Headers
{
  const { res } = await get("/");
  const h = res.headers;
  ok(/text\/html/.test(h.get("content-type") ?? ""), "home content-type is html", h.get("content-type") ?? "");
  ok(!h.get("set-cookie"), "home sets no cookies", h.get("set-cookie") ?? "none");
  ok(!h.get("x-powered-by"), "no x-powered-by header", h.get("x-powered-by") ?? "none");
  if (base.startsWith("https://")) {
    ok(!!h.get("strict-transport-security"), "strict-transport-security set", h.get("strict-transport-security") ?? "missing");
  }
}

console.log(failed === 0 ? "\nAll checks passed." : `\n${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
