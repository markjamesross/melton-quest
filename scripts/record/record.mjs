#!/usr/bin/env node
// Records silent demo clips of Melton Quest for the video (T7.2).
//
//   node scripts/record/record.mjs <baseUrl> <outDir>
//
// Needs Playwright with Chromium and ffmpeg (H.264). Neither is a project
// dependency, so nothing in package.json changes. See docs/recording.md.
//   PLAYWRIGHT_DIR  a folder whose node_modules has playwright (optional)
//   FFMPEG          path to an ffmpeg binary (default: ffmpeg on PATH)
//   ONLY            comma list of clip names to record, for example ONLY=home,shop
//   ASSETS_DIR      where the two Commons photos are kept (default: <outDir>/assets)
//
// The recordings are real runs against <baseUrl>: no mocks. They use the live
// daily quotas: 1 typed practice call, 3 message checks at most, 2 photo checks.

import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [baseArg, outArg] = process.argv.slice(2);
if (!baseArg || !outArg) {
  console.error("Usage: node scripts/record/record.mjs <baseUrl> <outDir>");
  process.exit(2);
}
const BASE = baseArg.replace(/\/+$/, "");
const OUT = path.resolve(outArg);
const ASSETS = path.resolve(process.env.ASSETS_DIR ?? path.join(OUT, "assets"));
const FFMPEG = process.env.FFMPEG ?? "ffmpeg";
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const W = 1440;
const H = 810;
const UA = "MeltonQuestRecorder/1.0 (demo recording; personal project)";

function loadPlaywright() {
  const roots = [process.env.PLAYWRIGHT_DIR, process.cwd()].filter(Boolean);
  for (const r of roots) {
    try {
      return createRequire(path.join(path.resolve(r), "/")) ("playwright");
    } catch {
      /* try next */
    }
  }
  console.error("playwright not found. Run: npm i --no-save playwright && npx playwright install chromium");
  process.exit(3);
}
const { chromium } = loadPlaywright();

fs.mkdirSync(OUT, { recursive: true });
fs.mkdirSync(ASSETS, { recursive: true });
const RAW = path.join(OUT, "raw");
fs.mkdirSync(RAW, { recursive: true });
const STATE = path.join(OUT, ".cards-state.json");

// ---------- Commons photos (open licences, downloaded, never committed) ----------
const PHOTOS = {
  "porkpie.jpg": {
    file: "-2021-11-10 Melton Mowbray pork pie, Trimingham, Norfolk.JPG",
    credit: "Commons, CC BY-SA 4.0",
  },
  "stilton.jpg": { file: "Blue Stilton cheese.jpg", credit: "Commons, public domain (Jon Sullivan)" },
};
async function ensurePhoto(name) {
  const dest = path.join(ASSETS, name);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 10000) return dest;
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(PHOTOS[name].file)}?width=1280`;
  const res = await fetch(url, { headers: { "User-Agent": UA }, redirect: "follow" });
  if (!res.ok) throw new Error(`download ${name}: ${res.status}`);
  fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  return dest;
}

// ---------- helpers: calm, human pace ----------
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const CURSOR = `
(() => {
  const mk = () => {
    if (document.getElementById("__cur")) return;
    const d = document.createElement("div");
    d.id = "__cur";
    d.style.cssText = "position:fixed;left:0;top:0;width:26px;height:26px;margin:-13px 0 0 -13px;border-radius:50%;" +
      "background:rgba(255,255,255,.55);border:3px solid #8b2e12;box-shadow:0 0 0 2px #fff;z-index:2147483647;pointer-events:none;transition:transform .08s linear;";
    document.documentElement.appendChild(d);
    window.addEventListener("mousemove", (e) => { d.style.left = e.clientX + "px"; d.style.top = e.clientY + "px"; }, true);
    window.addEventListener("mousedown", () => { d.style.transform = "scale(.7)"; }, true);
    window.addEventListener("mouseup", () => { d.style.transform = "scale(1)"; }, true);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mk); else mk();
})();`;

class Pilot {
  constructor(page) {
    this.page = page;
    this.x = W / 2;
    this.y = H / 3;
  }
  async glide(x, y, ms = 480) {
    const steps = Math.max(8, Math.round(ms / 20));
    const sx = this.x, sy = this.y;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; // ease in-out
      await this.page.mouse.move(sx + (x - sx) * e, sy + (y - sy) * e);
      await sleep(ms / steps);
    }
    this.x = x;
    this.y = y;
  }
  async centre(loc) {
    let b = await loc.boundingBox();
    if (!b || b.y < 140 || b.y + b.height > H - 40) {
      await loc.evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "center" }));
      await sleep(700);
    }
    // Wait until the element stops moving (smooth scrolling).
    for (let i = 0; i < 20; i++) {
      await sleep(120);
      const n = await loc.boundingBox();
      if (n && b && Math.abs(n.y - b.y) < 1) break;
      b = n;
    }
    if (b && (b.y < 140 || b.y + b.height > H - 20)) {
      await loc.evaluate((el) => el.scrollIntoView({ behavior: "instant", block: "center" }));
      await sleep(200);
      b = await loc.boundingBox();
    }
    if (!b) throw new Error("no box");
    return [b.x + b.width / 2, b.y + Math.min(b.height / 2, 40)];
  }
  async click(loc, { hold = 350 } = {}) {
    await loc.first().waitFor({ state: "visible", timeout: 30000 });
    const [x, y] = await this.centre(loc.first());
    await this.glide(x, y);
    await sleep(150);
    await this.page.mouse.down();
    await sleep(90);
    await this.page.mouse.up();
    await sleep(hold);
  }
  async hover(loc, ms = 800) {
    const [x, y] = await this.centre(loc.first());
    await this.glide(x, y);
    await sleep(ms);
  }
  // Smooth scroll by `px` pixels at about 420 px a second.
  async scroll(px, pxPerSec = 420) {
    const frames = Math.max(1, Math.round((Math.abs(px) / pxPerSec) * 60));
    const step = px / frames;
    for (let i = 0; i < frames; i++) {
      await this.page.mouse.wheel(0, step);
      await sleep(16);
    }
    await sleep(500);
  }
}

// ---------- clip runner ----------
const results = [];
async function clip(name, opts, body) {
  if (ONLY && !ONLY.includes(name)) return;
  console.log(`\n== ${name}`);
  const browser = await chromium.launch();
  const ctxOpts = {
    viewport: { width: W, height: H },
    deviceScaleFactor: 1,
    recordVideo: { dir: RAW, size: { width: W, height: H } },
    reducedMotion: "no-preference",
  };
  if (opts.state && fs.existsSync(STATE)) ctxOpts.storageState = STATE;
  const ctx = await browser.newContext(ctxOpts);
  await ctx.addInitScript(() => {
    try { localStorage.setItem("mq-text-size", "large"); } catch {}
  });
  await ctx.addInitScript(CURSOR);
  const page = await ctx.newPage();
  const t0 = Date.now();
  const pilot = new Pilot(page);
  let startAt = 0;
  const ready = () => { startAt = Date.now() - t0; };
  let ok = true;
  try {
    await body(page, pilot, ready, ctx);
    await sleep(1200);
  } catch (e) {
    ok = false;
    console.error(`FAILED ${name}: ${e.message.split("\n")[0]}`);
    try { await page.screenshot({ path: path.join(OUT, `${name}-failed.png`) }); } catch {}
  }
  if (ok && opts.saveState) await ctx.storageState({ path: STATE });
  const video = page.video();
  await ctx.close();
  await browser.close();
  if (!ok) return;
  const webm = await video.path();
  const mp4 = path.join(OUT, `${name}.mp4`);
  const ss = Math.max(0, startAt / 1000 - 0.15).toFixed(2);
  const r = spawnSync(FFMPEG, ["-y", "-ss", ss, "-i", webm, "-t", String(opts.max ?? 25), "-an", "-vf", "fps=30,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf", "20", "-movflags", "+faststart", mp4], { encoding: "utf8" });
  if (r.status !== 0) {
    console.error(r.stderr.slice(-500));
    return;
  }
  const dur = spawnSync(FFMPEG, ["-i", mp4], { encoding: "utf8" }).stderr.match(/Duration: (\d+):(\d+):([\d.]+)/);
  const secs = dur ? +dur[1] * 3600 + +dur[2] * 60 + +dur[3] : 0;
  const mb = fs.statSync(mp4).size / 1e6;
  results.push({ name, secs: secs.toFixed(1), mb: mb.toFixed(1), mp4 });
  console.log(`   ${name}.mp4  ${secs.toFixed(1)} s  ${mb.toFixed(1)} MB`);
}

async function open(page, p) {
  await page.goto(BASE + p, { waitUntil: "networkidle" });
  await sleep(600);
}

// ---------- the clips ----------
await clip("01-home", {}, async (page, pilot, ready) => {
  await open(page, "/");
  ready();
  await sleep(2800);
  await pilot.glide(900, 500, 900);
  await pilot.scroll(1400, 330);
  await sleep(1000);
  await pilot.scroll(-1400, 700);
  await sleep(900);
});

await clip("02-pie-shop", {}, async (page, pilot, ready) => {
  await open(page, "/shop");
  ready();
  await sleep(1000);
  await pilot.click(page.getByRole("button", { name: /Level 1/ }), { hold: 700 });
  for (let i = 0; i < 3; i++) {
    const body = await page.locator("main").innerText();
    const real = /Hi June, it's Pat|10 bags of plain flour/.test(body);
    await sleep(900);
    await pilot.click(page.getByRole("button", { name: real ? "Looks real" : "Looks like a scam", exact: true }), { hold: 500 });
    await page.getByRole("button", { name: "Next message" }).waitFor({ timeout: 15000 });
    await pilot.scroll(320, 520);
    await sleep(i < 2 ? 500 : 1200);
    if (i < 2) {
      await pilot.click(page.getByRole("button", { name: "Next message" }), { hold: 200 });
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: "smooth" }));
      await sleep(500);
    }
  }
});

await clip("03-check-a-message", {}, async (page, pilot, ready) => {
  await open(page, "/check");
  ready();
  await sleep(1500);
  await pilot.click(page.locator("textarea"));
  await page.locator("textarea").fill(
    "SwiftParcel: We missed you today. Your parcel is on hold. Pay £1.45 to rebook delivery: swiftparcel-rebook.example/pay",
  );
  await sleep(1800);
  await pilot.click(page.getByRole("button", { name: "Check this message" }), { hold: 300 });
  await page.getByText("Looks like a scam", { exact: true }).first().waitFor({ timeout: 45000 });
  await sleep(1500);
  await pilot.scroll(520, 260);
  await sleep(1400);
  await pilot.scroll(420, 300);
  await sleep(1000);
});

await clip("04-practice-call-typed", { max: 50 }, async (page, pilot, ready) => {
  await open(page, "/call");
  ready();
  await sleep(1400);
  await pilot.click(page.getByRole("button", { name: /A tax refund/ }), { hold: 1200 });
  await pilot.hover(page.getByRole("button", { name: "Start the call" }), 900); // voice mode exists; typed here
  await pilot.click(page.getByRole("button", { name: "Practise by typing instead" }), { hold: 600 });
  await page.getByText(/Caller: /).first().waitFor({ timeout: 30000 });
  await sleep(2200);
  const box = page.getByPlaceholder("Type what you would say");
  const callerLines = async () => (await page.locator("main").innerText()).split("Caller:").length - 1;
  const say = async (text) => {
    const n = await callerLines();
    await pilot.click(box, { hold: 200 });
    await box.pressSequentially(text, { delay: 55 });
    await sleep(500);
    await pilot.click(page.getByRole("button", { name: "Say it" }), { hold: 300 });
    await page.waitForFunction((k) => document.querySelector("main").innerText.split("Caller:").length - 1 > k, n, { timeout: 25000 }).catch(() => {});
    await sleep(2600);
  };
  await say("Which office are you from?");
  await say("I am going to hang up and ring the tax office myself.");
  await pilot.click(page.getByRole("button", { name: /Hang up/ }), { hold: 2500 });
  await page.getByRole("button", { name: /Hang up/ }).waitFor({ state: "hidden", timeout: 20000 }).catch(() => {});
  await sleep(2000);
  await pilot.scroll(450, 240);
  await sleep(2000);
  console.log("   debrief text starts:", (await page.locator("main").innerText()).slice(0, 200).replace(/\n+/g, " | "));
});

await clip("05-pie-trail", {}, async (page, pilot, ready) => {
  await open(page, "/trail");
  await sleep(2500); // let the map tiles load before recording starts
  ready();
  await sleep(1500);
  await pilot.click(page.getByRole("button", { name: /^Stop 1:/ }), { hold: 1200 });
  // The chosen stop's detail (story, "I'm here") shows directly under the map.
  const detail = page.getByRole("region", { name: "Stop details" });
  await detail.waitFor({ timeout: 10000 });
  await sleep(1800);
  await pilot.hover(detail.getByText(/Swan Porch/).first(), 1500);
  await pilot.click(page.getByRole("button", { name: "I'm here" }), { hold: 900 });
  await page.getByText(/Safety tip/).first().waitFor({ timeout: 15000 });
  await sleep(1500);
  await pilot.hover(page.getByText(/Safety tip/).first(), 2500);
});

await clip("06-escape-room", {}, async (page, pilot, ready) => {
  await open(page, "/room");
  ready();
  await sleep(1200);
  await pilot.click(page.getByRole("button", { name: "Start" }), { hold: 600 });
  await pilot.click(page.getByRole("button", { name: /The email on the counter/ }), { hold: 900 });
  await pilot.click(page.getByRole("button", { name: /secure-help/ }), { hold: 400 });
  await pilot.click(page.getByRole("button", { name: "Check", exact: true }), { hold: 600 });
  await page.getByText(/Solved!/).first().waitFor({ timeout: 10000 });
  await pilot.click(page.getByRole("button", { name: "Back to the room" }).last(), { hold: 600 });
  await pilot.click(page.getByRole("button", { name: /The letter under the door/ }), { hold: 900 });
  for (const t of [/act within 2 hours/, /asks for your PIN/, /Do not tell anyone/]) {
    await pilot.click(page.getByRole("button", { name: t }), { hold: 250 });
  }
  await pilot.click(page.getByRole("button", { name: "Check", exact: true }), { hold: 600 });
  await page.getByText(/Solved!/).first().waitFor({ timeout: 10000 });
  await sleep(600);
});

await clip("07-photo-check", { saveState: true }, async (page, pilot, ready) => {
  const photo = await ensurePhoto("porkpie.jpg");
  await open(page, "/photo-check");
  ready();
  await sleep(2200);
  const btn = page.getByRole("button", { name: "Take or choose a photo" });
  await pilot.glide(...(await pilot.centre(btn)));
  await sleep(500);
  const [chooser] = await Promise.all([page.waitForEvent("filechooser"), pilot.click(btn, { hold: 300 })]);
  await chooser.setFiles(photo);
  // New confirm step: "Is this a pork pie?" Yes / No.
  await page.getByRole("button", { name: "Yes, that is it" }).waitFor({ timeout: 60000 });
  await sleep(2500);
  await pilot.click(page.getByRole("button", { name: "Yes, that is it" }), { hold: 800 });
  await page.getByText("You found a card!").waitFor({ timeout: 30000 });
  await sleep(1500);
  await pilot.scroll(520, 240);
  await sleep(1500);
  await pilot.scroll(520, 240);
  await sleep(1500);
});

// Second card, not recorded, so that the compare view has two cards.
if (!ONLY || ONLY.includes("08-my-cards-compare")) {
  const photo = await ensurePhoto("stilton.jpg");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, storageState: fs.existsSync(STATE) ? STATE : undefined });
  const page = await ctx.newPage();
  await open(page, "/photo-check");
  await page.locator("input[type=file]").first().setInputFiles(photo);
  await page.getByRole("button", { name: "Yes, that is it" }).click({ timeout: 60000 }).catch(() => {});
  await page.getByText("You found a card!").waitFor({ timeout: 60000 }).catch(() => console.error("stilton card not found"));
  await ctx.storageState({ path: STATE });
  await browser.close();
}

await clip("08-my-cards-compare", { state: true }, async (page, pilot, ready) => {
  await open(page, "/cards");
  ready();
  await sleep(2000);
  await pilot.scroll(500, 300);
  await sleep(800);
  await page.locator("#compare").evaluate((el) => el.scrollIntoView({ behavior: "smooth", block: "start" }));
  await sleep(1500);
  const toggles = page.locator('section[aria-labelledby="compare"] button[aria-pressed]');
  await toggles.first().waitFor({ timeout: 10000 });
  await pilot.click(toggles.nth(0), { hold: 900 });
  await pilot.click(toggles.nth(1), { hold: 1200 });
  await pilot.scroll(420, 240);
  await sleep(2500);
});

await clip("09-photo-credits", {}, async (page, pilot, ready) => {
  await open(page, "/credits");
  ready();
  await sleep(2500);
  await pilot.glide(900, 450, 700);
  await pilot.scroll(1500, 300);
  await sleep(1200);
});

console.log("\nDone.\n" + results.map((r) => `${r.name}\t${r.secs} s\t${r.mb} MB\t${r.mp4}`).join("\n"));
