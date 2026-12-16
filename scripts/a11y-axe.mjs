// Runs axe-core on every page at two widths and two text sizes.
// Not part of CI. Needs: npm i --no-save playwright @axe-core/playwright
// Usage: node scripts/a11y-axe.mjs https://preview-l4rb--melton-quest.amplify.app [browser]
// Env: CHROMIUM_PATH to use an installed Chromium.
import { chromium, firefox, webkit } from "playwright";
import { AxeBuilder } from "@axe-core/playwright";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const engine = { chromium, firefox, webkit }[process.argv[3] ?? "chromium"];
const PAGES = ["/", "/shop", "/trail", "/room", "/photo-check", "/cards", "/check", "/call", "/credits", "/privacy"];
const WIDTHS = [1440, 390];
const SIZES = ["normal", "xlarge"];

const browser = await engine.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
});
const rows = [];
for (const width of WIDTHS) {
  for (const size of SIZES) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 } });
    await ctx.addInitScript((s) => {
      try { localStorage.setItem("mq-text-size", s); } catch {}
    }, size);
    for (const path of PAGES) {
      const page = await ctx.newPage();
      await page.goto(base + path, { waitUntil: "networkidle" });
      const states = [["", async () => {}]];
      if (path === "/shop") {
        states.push(["+level1", async () => {
          await page.getByRole("button", { name: /Level 1/ }).click();
          await page.waitForTimeout(400);
        }]);
        states.push(["+answered", async () => {
          await page.getByRole("button", { name: /real|scam/i }).first().click();
          await page.waitForTimeout(400);
        }]);
      }
      for (const [label, act] of states) {
        await act();
        const res = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        for (const v of res.violations) {
          rows.push({
            page: path + label, width, size, id: v.id, impact: v.impact,
            nodes: v.nodes.length, sample: v.nodes[0].target.join(" "), help: v.help,
          });
        }
        const small = await page.evaluate(() => {
          const out = [];
          for (const el of document.querySelectorAll("a[href],button,input,select,textarea,summary,[role=button]")) {
            const r = el.getBoundingClientRect();
            const cs = getComputedStyle(el);
            if (r.width === 0 || r.height === 0 || cs.visibility === "hidden") continue;
            if (el.closest(".sr-only") || el.matches("a[href^='#main']")) continue;
            if (r.height < 44 || r.width < 44) out.push(`${el.tagName.toLowerCase()} "${(el.textContent || el.getAttribute("aria-label") || "").trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`);
          }
          return out;
        });
        for (const t of small) rows.push({ page: path + label, width, size, id: "tap-target-44", impact: "serious", nodes: 1, sample: t, help: "under 44px" });
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
        if (overflow) rows.push({ page: path + label, width, size, id: "horizontal-overflow", impact: "serious", nodes: 1, sample: "html", help: "page scrolls sideways" });
      }
      await page.close();
    }
    await ctx.close();
  }
}
await browser.close();
const by = {};
for (const r of rows) by[r.impact] = (by[r.impact] ?? 0) + 1;
console.log(JSON.stringify({ base, counts: by, total: rows.length }, null, 1));
const seen = new Set();
for (const r of rows) {
  const k = `${r.id}|${r.page}|${r.sample}`;
  if (seen.has(k)) continue;
  seen.add(k);
  console.log(`${r.impact}\t${r.id}\t${r.page}\t${r.width}/${r.size}\t${r.nodes}\t${r.sample}`);
}
