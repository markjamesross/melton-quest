import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { checkDir, syllables } from './check-content.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const script = join(here, 'check-content.mjs');
const run = (d) => spawnSync(process.execPath, [script, d], { encoding: 'utf8' });

test('good fixture passes with a warning for verified:false', () => {
  const r = run(join(here, 'fixtures/good'));
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /1 item\(s\) with "verified": false/);
});

test('bad fixture fails on each rule', () => {
  const r = run(join(here, 'fixtures/bad'));
  assert.equal(r.status, 1);
  assert.match(r.stderr, /real brand name "Barclays"/);
  assert.match(r.stderr, /US spelling "color"/);
  assert.match(r.stderr, /"sources" is empty/);
  assert.match(r.stderr, /"verified" missing/);
  assert.match(r.stderr, /government name "HMRC"/);
});

test('missing or empty folder passes with a note', () => {
  assert.equal(checkDir(join(here, 'fixtures/nope')).errors.length, 0);
  const r = run(mkdtempSync(join(tmpdir(), 'cc-')));
  assert.equal(r.status, 0);
  assert.match(r.stdout, /NOTE/);
});

test('warns on long sentences and long words', () => {
  const words = Array(21).fill('word').join(' ');
  
  const d = mkdtempSync(join(tmpdir(), 'cc-'));
  writeFileSync(join(d, 'x.json'), JSON.stringify({ text: `${words}. An unbelievable situation.` }));
  const r = checkDir(d);
  assert.equal(r.errors.length, 0);
  assert.ok(r.warnings.some((w) => /21 words/.test(w)));
  assert.ok(r.warnings.some((w) => /unbelievable/.test(w)));
});

test('syllable heuristic', () => {
  assert.equal(syllables('cat'), 1);
  assert.equal(syllables('letter'), 2);
  assert.ok(syllables('unbelievable') > 4);
});



