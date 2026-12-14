#!/usr/bin/env node
// Content check for content/*.json. Rules are documented in docs/content-rules.md.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'content';

const TEXT_KEYS = new Set(['text', 'body', 'title', 'lesson', 'comparison', 'rule', 'hint', 'clue', 'story', 'question', 'answer', 'explanation', 'feedback', 'name']);
const BRAND_FILES = new Set(['messages.json', 'puzzles.json', 'cards.json']);
const US_SPELLINGS = /\b(color|favorite|center|realize|organize)(s|d|ing|r|rs)?\b/gi;
const MAX_WORDS = 20;
const MAX_SYLLABLES = 4;

const banned = JSON.parse(readFileSync(join(here, 'banned-brands.json'), 'utf8'));
const brands = Object.values(banned.brands).flat();
const government = banned.government;
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const nameRe = (list) => new RegExp(`(?<![\\w])(${list.map(esc).join('|')})(?![\\w])`, 'g'); // case-sensitive: "sky" is fine, "Sky" is not
const brandRe = nameRe(brands);
const govRe = nameRe(government);

export function syllables(word) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const stripped = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const m = stripped.match(/[aeiouy]{1,2}/g);
  return m ? m.length : 1;
}

function brandChecked(file, key) {
  if (!BRAND_FILES.has(file)) return false;
  if (file === 'cards.json' && key === 'name') return false;
  return true;
}

export function checkDir(root) {
  const errors = [];
  const warnings = [];
  let unverified = 0;
  if (!existsSync(root)) return { errors, warnings, notes: [`${root} not found: nothing to check`], files: 0 };
  const files = readdirSync(root).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) return { errors, warnings, notes: [`${root} has no JSON files: nothing to check`], files: 0 };

  const text = (file, path, key, value) => {
    if (brandChecked(file, key)) {
      for (const m of value.matchAll(brandRe)) errors.push(`${file} ${path}: real brand name "${m[1]}"`);
      if (key !== 'lesson') for (const m of value.matchAll(govRe)) errors.push(`${file} ${path}: government name "${m[1]}" is only allowed in "lesson" text or an "impersonates" field`);
    }
    for (const m of value.matchAll(US_SPELLINGS)) errors.push(`${file} ${path}: US spelling "${m[0]}"`);
    const plain = value.replace(/https?:\/\/\S+/g, '');
    for (const s of plain.split(/(?<=[.!?])\s+/)) {
      const n = s.split(/\s+/).filter(Boolean).length;
      if (n > MAX_WORDS) warnings.push(`${file} ${path}: sentence of ${n} words (max ${MAX_WORDS})`);
    }
    for (const w of new Set(plain.match(/[A-Za-z']+/g) ?? [])) {
      if (syllables(w) > MAX_SYLLABLES) warnings.push(`${file} ${path}: long word "${w}"`);
    }
  };

  const walk = (file, node, path, textKey) => {
    if (typeof node === 'string') {
      if (textKey) text(file, path, textKey, node);
    } else if (Array.isArray(node)) {
      node.forEach((v, i) => walk(file, v, `${path}[${i}]`, textKey));
    } else if (node && typeof node === 'object') {
      if ('sources' in node) {
        if (!Array.isArray(node.sources) || node.sources.length === 0) errors.push(`${file} ${path || '$'}: "sources" is empty`);
        if (typeof node.verified !== 'boolean') errors.push(`${file} ${path || '$'}: "verified" missing next to "sources"`);
        else if (node.verified === false) unverified++;
      }
      for (const [k, v] of Object.entries(node)) walk(file, v, path ? `${path}.${k}` : k, TEXT_KEYS.has(k) ? k : null);
    }
  };

  for (const f of files) {
    let data;
    try { data = JSON.parse(readFileSync(join(root, f), 'utf8')); } catch (e) { errors.push(`${f}: invalid JSON (${e.message})`); continue; }
    walk(basename(f), data, '', null);
  }
  if (unverified) warnings.unshift(`${unverified} item(s) with "verified": false`);
  return { errors, warnings, notes: [], files: files.length };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const r = checkDir(dir);
  r.notes.forEach((n) => console.log(`NOTE: ${n}`));
  r.warnings.forEach((w) => console.log(`WARN: ${w}`));
  r.errors.forEach((e) => console.error(`FAIL: ${e}`));
  console.log(`Checked ${r.files} file(s): ${r.errors.length} error(s), ${r.warnings.length} warning(s)`);
  process.exit(r.errors.length ? 1 : 0);
}
