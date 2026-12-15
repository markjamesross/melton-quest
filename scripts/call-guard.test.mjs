import { test } from 'node:test';
import assert from 'node:assert/strict';
import { looksLikeSecret, redactSecrets, alreadyWarns } from '../lib/call/guard.ts';

test('digit guard catches card numbers, spoken digits and short codes', () => {
  assert.ok(looksLikeSecret('my card is 4111 1111 1111 1111'));
  assert.ok(looksLikeSecret('four one one one two two'));
  assert.ok(looksLikeSecret('my pin is 4821'));
  assert.ok(looksLikeSecret('the code is 482913'));
  assert.ok(!looksLikeSecret('I was born in 1948 and live at number 12'));
  assert.ok(!looksLikeSecret('I will ring my bank back'));
});

test('redact hides number runs', () => {
  const r = redactSecrets('it is 4111 1111 1111 1111 ok');
  assert.ok(!/\d{4}/.test(r));
});

test('alreadyWarns sees a warning', () => {
  assert.ok(alreadyWarns('This is practice. Never say real numbers.'));
  assert.ok(!alreadyWarns('Please read me the number on your card.'));
});
