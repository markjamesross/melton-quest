// Tests for the Photo Check decision (lib/photoDecide.ts): accept, confirm and none.
import { test } from "node:test";
import assert from "node:assert/strict";
import { decide } from "../lib/photoDecide.ts";

const scores = (s) => "```json\n" + JSON.stringify({ scores: s }) + "\n```";
const zero = { "pork-pie": 0, "blue-stilton": 0, "melton-hunt-cake": 0, "red-leicester": 0 };

test("a sure cheese is awarded straight away", () => {
  assert.deepEqual(decide(scores({ ...zero, "blue-stilton": 0.9 })), {
    food: "blue-stilton",
    confidence: 0.9,
    candidate: "none",
  });
});

test("a pork pie at 0.9 goes to the confirm step, not straight to a card", () => {
  assert.deepEqual(decide(scores({ ...zero, "pork-pie": 0.9 })), { food: "none", confidence: 0.9, candidate: "pork-pie" });
  assert.equal(decide(scores({ ...zero, "pork-pie": 0.95 })).food, "pork-pie");
});

test("a middling score asks the player", () => {
  assert.deepEqual(decide(scores({ ...zero, "melton-hunt-cake": 0.5, "red-leicester": 0.2 })), {
    food: "none",
    confidence: 0.5,
    candidate: "melton-hunt-cake",
  });
});

test("below 0.35 is none", () => {
  assert.deepEqual(decide(scores({ ...zero, "red-leicester": 0.3 })), { food: "none", confidence: 0.3, candidate: "none" });
  assert.deepEqual(decide(scores(zero)), { food: "none", confidence: 0, candidate: "none" });
});

test("the older one-answer and ranked replies still work", () => {
  assert.equal(decide('{"food":"red-leicester","confidence":0.9}').food, "red-leicester");
  assert.equal(
    decide('{"first":{"food":"none","confidence":0.9},"second":{"food":"pork-pie","confidence":0.5}}').candidate,
    "pork-pie",
  );
  // A second guess never awards a card on its own.
  assert.equal(
    decide('{"first":{"food":"none","confidence":0.9},"second":{"food":"pork-pie","confidence":0.99}}').food,
    "none",
  );
});

test("junk, bad numbers and unknown foods are none", () => {
  for (const text of ["", "no idea", "{oops", '{"food":"cheddar","confidence":0.99}', '{"scores":{"pork-pie":7}}']) {
    const a = decide(text);
    assert.equal(a.food, "none");
    assert.equal(a.candidate, "none");
  }
});
