// Photo Check accuracy test. Runs the production prompt from lib/ai.ts on a set of open-licence
// Wikimedia Commons photos through `aws bedrock-runtime converse`, and prints expected vs got.
//
//   node scripts/photo-eval.mjs fetch                     download the photos (not committed) into --dir
//   node scripts/photo-eval.mjs run                       call the model and print the table
//
// Options:
//   --dir <path>          where photos and cached replies live (default .photo-eval, git-ignored by name below)
//   --ai <file>           read the prompt from this copy of lib/ai.ts (default lib/ai.ts)
//   --accept <n>          accept threshold (default: ACCEPT_CONFIDENCE from lib/photoDecide.ts)
//   --confirm-min <n>     confirm threshold (default: CONFIRM_MIN_CONFIDENCE)
//   --max-tokens <n>      model output limit (default: 100, the same as the route)
//   --only <a,b>          only photos whose file name or title contains one of these words (a cheap spot check)
//   --tag <name>          label used in the cache key, so two prompts never share replies
//
// Replies are cached in <dir>/replies, so changing a threshold re-scores for free. A new prompt
// costs one model call per photo (the set is the photos listed in scripts/fixtures/photo-set.json).
// It needs the AWS CLI with Bedrock access to Nova 2 Lite in us-east-1. It never logs the images.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { decide, ACCEPT_CONFIDENCE, CONFIRM_MIN_CONFIDENCE } from "../lib/photoDecide.ts";

const args = process.argv.slice(2);
const cmd = args[0] ?? "run";
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const dir = opt("dir", ".photo-eval");
const aiFile = opt("ai", "lib/ai.ts");
const accept = Number(opt("accept", ACCEPT_CONFIDENCE));
const confirmMin = Number(opt("confirm-min", CONFIRM_MIN_CONFIDENCE));
const maxTokens = Number(opt("max-tokens", 100));
const tag = opt("tag", "");
const only = opt("only", "")
  .split(",")
  .filter(Boolean)
  .map((x) => x.toLowerCase());
const MODEL = "us.amazon.nova-2-lite-v1:0";
const REGION = "us-east-1";
const UA = "melton-quest-photo-eval/1.0 (personal competition project)";

const allPhotos = JSON.parse(readFileSync(new URL("./fixtures/photo-set.json", import.meta.url), "utf8"));
const set = only.length
  ? allPhotos.filter((p) => only.some((w) => p.file.toLowerCase().includes(w) || p.title.toLowerCase().includes(w)))
  : allPhotos;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function download() {
  mkdirSync(join(dir, "img"), { recursive: true });
  // Commons asks for a polite pace, so go slowly and back off on a 429.
  for (const p of set) {
    const path = join(dir, "img", p.file);
    if (existsSync(path)) continue;
    for (let attempt = 0; attempt < 5; attempt++) {
      const res = await fetch(p.thumb, { headers: { "User-Agent": UA } });
      if (res.ok) {
        writeFileSync(path, Buffer.from(await res.arrayBuffer()));
        break;
      }
      await sleep(15000 * (attempt + 1));
    }
    await sleep(6000);
  }
  console.log(`Photos are in ${join(dir, "img")}`);
}

function promptText() {
  const src = readFileSync(aiFile, "utf8");
  const m = src.match(/export const PHOTO_PROMPT = `([\s\S]*?)`;/);
  if (!m) throw new Error("PHOTO_PROMPT not found in " + aiFile);
  return m[1];
}

function ask(prompt, imagePath) {
  const req = {
    modelId: MODEL,
    messages: [
      {
        role: "user",
        content: [
          { text: prompt },
          { image: { format: "jpeg", source: { bytes: readFileSync(imagePath).toString("base64") } } },
        ],
      },
    ],
    inferenceConfig: { maxTokens: maxTokens, temperature: 0 },
  };
  const reqPath = join(dir, "req.json");
  writeFileSync(reqPath, JSON.stringify(req));
  const out = execFileSync(
    "aws",
    ["bedrock-runtime", "converse", "--region", REGION, "--cli-input-json", `file://${reqPath}`, "--output", "json"],
    { encoding: "utf8", maxBuffer: 1 << 24 },
  );
  return JSON.parse(out).output.message.content.map((c) => c.text ?? "").join("");
}

async function run() {
  mkdirSync(join(dir, "replies"), { recursive: true });
  const prompt = promptText();
  const key = createHash("sha256").update(prompt + maxTokens + tag).digest("hex").slice(0, 10);
  let calls = 0;
  const rows = [];
  for (const p of set) {
    const cachePath = join(dir, "replies", `${key}-${p.file}.txt`);
    let text;
    if (existsSync(cachePath)) text = readFileSync(cachePath, "utf8");
    else {
      const img = join(dir, "img", p.file);
      if (!existsSync(img)) throw new Error(`Missing ${img}. Run: node scripts/photo-eval.mjs fetch`);
      text = ask(prompt, img);
      calls++;
      writeFileSync(cachePath, text);
    }
    const a = decide(text, accept, confirmMin);
    const outcome = a.food !== "none" ? `ACCEPT ${a.food}` : a.candidate !== "none" ? `CONFIRM ${a.candidate}` : "none";
    const isFood = p.expected !== "none";
    const shown = a.food !== "none" ? a.food : a.candidate;
    let verdict;
    if (isFood) verdict = a.food === p.expected ? "accepted" : a.candidate === p.expected ? "confirm" : "MISSED";
    else verdict = a.food !== "none" ? "FALSE ACCEPT" : a.candidate !== "none" ? "confirm (wrong food)" : "ok";
    rows.push({ p, outcome, verdict, conf: a.confidence, shown });
  }
  console.log(`prompt ${key} | accept ${accept} | confirm from ${confirmMin} | new model calls ${calls}\n`);
  console.log("expected          | got                       | conf | verdict              | file");
  for (const r of rows)
    console.log(
      `${r.p.expected.padEnd(17)} | ${r.outcome.padEnd(25)} | ${r.conf.toFixed(2)} | ${r.verdict.padEnd(20)} | ${r.p.title}`,
    );
  const food = rows.filter((r) => r.p.expected !== "none");
  const non = rows.filter((r) => r.p.expected === "none");
  const n = (rs, v) => rs.filter((r) => r.verdict === v).length;
  console.log(
    `\nFood photos ${food.length}: accepted ${n(food, "accepted")}, sent to confirm ${n(food, "confirm")}, missed ${n(food, "MISSED")}`,
  );
  console.log(
    `Other photos ${non.length}: none ${n(non, "ok")}, confirm ${n(non, "confirm (wrong food)")}, FALSE ACCEPT ${n(non, "FALSE ACCEPT")}`,
  );
  for (const f of ["pork-pie", "blue-stilton", "red-leicester", "melton-hunt-cake"]) {
    const rs = food.filter((r) => r.p.expected === f);
    console.log(`  ${f}: ${n(rs, "accepted")} accepted, ${n(rs, "confirm")} confirm, ${n(rs, "MISSED")} missed of ${rs.length}`);
  }
}

if (cmd === "fetch") await download();
else if (cmd === "run") await run();
else console.error("Use: fetch | run");
