// Turns the model's reply into the answer the Photo Check page uses. No imports, so the
// route, the tests and scripts/photo-eval.mjs all share this one copy.

export const FOOD_IDS = ["pork-pie", "blue-stilton", "melton-hunt-cake", "red-leicester"] as const;
export type FoodChoice = (typeof FOOD_IDS)[number];
export type PhotoFood = FoodChoice | "none";

// At or above this confidence the card is awarded straight away.
export const ACCEPT_CONFIDENCE = 0.85;
// Pork pie needs more: the model scored a cut Cornish pasty 0.9 for pork pie, the same as real pork pies,
// so a pork pie always goes through the "Is this a pork pie?" step unless the model is very sure.
export const ACCEPT_BY_FOOD: Partial<Record<FoodChoice, number>> = { "pork-pie": 0.95 };
// From here up to ACCEPT_CONFIDENCE the page asks "Is this a pork pie?". Below it the answer is "none".
// (Both numbers are tuned in docs/model-test.md.)
export const CONFIRM_MIN_CONFIDENCE = 0.35;

export type PhotoAnswer = {
  /** The food to award now, or "none". */
  food: PhotoFood;
  /** Confidence of the top answer, 0 to 1. */
  confidence: number;
  /** The food to ask about ("Is this a pork pie?"), or "none". Set only when food is "none". */
  candidate: PhotoFood;
};

type Guess = { food: PhotoFood; confidence: number };

function toGuess(raw: unknown): Guess {
  const r = (raw ?? {}) as { food?: unknown; confidence?: unknown };
  const confidence =
    typeof r.confidence === "number" && r.confidence >= 0 && r.confidence <= 1 ? r.confidence : 0;
  const food = (FOOD_IDS as readonly unknown[]).includes(r.food) ? (r.food as FoodChoice) : "none";
  return { food, confidence };
}

/** Reads the model text and ranks the guesses. */
export function parseGuesses(text: string): { first: Guess; second: Guess } {
  let parsed: Record<string, unknown> = {};
  try {
    const match = text.match(/\{[\s\S]*\}/);
    parsed = match ? JSON.parse(match[0]) : {};
  } catch {
    parsed = {};
  }
  // The current prompt asks for a score for each food. The top two scores become the ranked guesses.
  if (parsed.scores && typeof parsed.scores === "object") {
    const scores = parsed.scores as Record<string, unknown>;
    const ranked = FOOD_IDS.map((food) => toGuess({ food, confidence: scores[food] })).sort(
      (a, b) => b.confidence - a.confidence,
    );
    return { first: ranked[0], second: ranked[1] };
  }
  // Older answers: {"first":{...},"second":{...}} or {"food","confidence"}.
  const first = toGuess(parsed.first ?? parsed);
  const second = toGuess(parsed.second);
  return { first, second };
}

export function decide(
  text: string,
  accept: number = ACCEPT_CONFIDENCE,
  confirmMin: number = CONFIRM_MIN_CONFIDENCE,
): PhotoAnswer {
  const { first, second } = parseGuesses(text);
  // Use the first answer if it names a food. If it says "none" but the second guess names a food, ask about that one.
  const top = first.food !== "none" ? first : second;
  if (top.food === "none") return { food: "none", confidence: first.confidence, candidate: "none" };
  const needed = Math.max(accept, ACCEPT_BY_FOOD[top.food] ?? 0);
  if (top.confidence >= needed && top === first) return { food: top.food, confidence: top.confidence, candidate: "none" };
  if (top.confidence >= confirmMin) return { food: "none", confidence: top.confidence, candidate: top.food };
  return { food: "none", confidence: top.confidence, candidate: "none" };
}
