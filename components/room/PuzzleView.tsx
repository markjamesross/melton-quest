"use client";

import { useRef, useState } from "react";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import type { Puzzle } from "@/lib/types/puzzles";
import { RoomIcon } from "./icons";

const NUDGES = [
  "Not quite. That is fine, have another look.",
  "Nearly there. Take your time and try once more.",
];

const btn =
  "rounded-xl border-2 border-accent px-5 py-2 text-lg font-semibold min-h-[48px]";
const btnPrimary = `${btn} bg-accent text-accent-text`;
const btnPlain = `${btn} bg-surface text-accent`;

function initialOrder(p: Puzzle): string[] {
  const ids = (p.options ?? []).map((o) => o.id);
  const ans = p.answer as string[];
  if (ids.length > 1 && ids.every((x, i) => x === ans[i])) {
    [ids[0], ids[1]] = [ids[1], ids[0]];
  }
  return ids;
}

export default function PuzzleView({
  puzzle,
  solved,
  digit,
  onSolved,
  onContinue,
  isLast,
}: {
  puzzle: Puzzle;
  solved: boolean;
  digit?: string;
  onSolved: () => void;
  onContinue: () => void;
  isLast: boolean;
}) {
  const [choice, setChoice] = useState<string | null>(null);
  const [spot, setSpot] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>(() => initialOrder(puzzle));
  const [dials, setDials] = useState<number[]>([0, 0, 0, 0]);
  const [tries, setTries] = useState(0);
  const [hints, setHints] = useState(0);
  const [why, setWhy] = useState(false);
  const [msg, setMsg] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);

  const options = puzzle.options ?? [];
  const text = (id: string) => options.find((o) => o.id === id)?.text ?? id;
  const showExplanation = solved || why || tries >= 2;

  function check() {
    let ok = false;
    if (puzzle.type === "choice") {
      if (choice === null) return setMsg("Pick one answer first.");
      ok = choice === puzzle.answer;
    } else if (puzzle.type === "spot") {
      if (spot.length === 0) return setMsg("Tap the ones you think are wrong first.");
      const ans = puzzle.answer as string[];
      ok = spot.length === ans.length && ans.every((a) => spot.includes(a));
    } else if (puzzle.type === "order") {
      ok = order.join(",") === (puzzle.answer as string[]).join(",");
    } else {
      ok = dials.join("") === puzzle.answer;
    }
    if (ok) {
      setMsg("");
      onSolved();
    } else {
      setMsg(NUDGES[Math.min(tries, NUDGES.length - 1)]);
      setTries(tries + 1);
    }
  }

  function move(i: number, d: number) {
    const j = i + d;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setMsg(`Moved. ${text(next[j])} is now number ${j + 1}.`);
  }

  function turn(i: number, d: number) {
    setDials(dials.map((v, k) => (k === i ? (v + d + 10) % 10 : v)));
  }

  const locked = solved;

  return (
    <section
      aria-labelledby="puzzle-title"
      className="rounded-2xl border-2 border-border bg-surface p-5 md:p-8"
    >
      <div className="flex items-center gap-4">
        <RoomIcon id={puzzle.id} />
        <div>
          <p className="text-muted">Puzzle {puzzle.order} of 6</p>
          <h2
            id="puzzle-title"
            tabIndex={-1}
            ref={headingRef}
            data-puzzle-heading
            className="text-2xl font-bold"
          >
            {puzzle.title}
          </h2>
        </div>
      </div>

      {puzzle.id === "cattle-market-guess" ? (
        <Photo id="scenes/market" className="mt-4 max-w-xl" />
      ) : null}

      <div className="mt-4 space-y-2 text-lg">
        <p>{puzzle.setup}</p>
        <p className="font-bold">{puzzle.question}</p>
        <ReadAloud text={`${puzzle.setup} ${puzzle.question}`} />
      </div>

      {puzzle.type === "choice" && (
        <fieldset className="mt-4 min-w-0" disabled={locked}>
          <legend className="sr-only">{puzzle.question}</legend>
          <div className="grid gap-3">
            {options.map((o) => (
              <label
                key={o.id}
                className={`flex cursor-pointer items-center gap-3 rounded-xl border-2 p-4 text-lg ${
                  choice === o.id ? "border-accent bg-background font-bold" : "border-border"
                }`}
              >
                <input
                  type="radio"
                  name={puzzle.id}
                  className="h-6 w-6 accent-[#8a2f12]"
                  checked={choice === o.id}
                  onChange={() => setChoice(o.id)}
                />
                {o.text}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {puzzle.type === "spot" && (
        <fieldset className="mt-4 min-w-0" disabled={locked}>
          <legend className="sr-only">{puzzle.question} Tick every one that is wrong.</legend>
          <p className="mb-2 text-muted">Tap the ones that are wrong. Tap again to undo.</p>
          <div className="grid gap-3">
            {options.map((o) => {
              const on = spot.includes(o.id);
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSpot(on ? spot.filter((s) => s !== o.id) : [...spot, o.id])}
                  className={`flex min-w-0 items-center gap-3 rounded-xl border-2 p-4 text-left text-lg ${
                    on ? "border-accent bg-background font-bold" : "border-border bg-surface"
                  }`}
                >
                  <span aria-hidden className="text-2xl">
                    {on ? "☑" : "☐"}
                  </span>
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {on ? <span className="sr-only">Selected as wrong: </span> : null}
                    {o.text}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {puzzle.type === "order" && (
        <div className="mt-4">
          <p className="mb-2 text-muted">Use the Up and Down buttons. Oldest goes at the top.</p>
          <ol className="grid gap-3">
            {order.map((id, i) => (
              <li
                key={id}
                className="flex flex-wrap items-center gap-3 rounded-xl border-2 border-border p-3 text-lg"
              >
                <span className="font-bold">{i + 1}.</span>
                <span className="min-w-0 flex-1">{text(id)}</span>
                <span className="flex gap-2">
                  <button
                    type="button"
                    className={btnPlain}
                    disabled={locked || i === 0}
                    onClick={() => move(i, -1)}
                    aria-label={`Move up: ${text(id)}`}
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    className={btnPlain}
                    disabled={locked || i === order.length - 1}
                    onClick={() => move(i, 1)}
                    aria-label={`Move down: ${text(id)}`}
                  >
                    Down
                  </button>
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {puzzle.type === "code" && (
        <div className="mt-4 flex flex-wrap justify-center gap-3" role="group" aria-label="Safe dials">
          {dials.map((v, i) => (
            <div key={i} className="flex flex-col items-center gap-2">
              <button
                type="button"
                className={btnPlain}
                disabled={locked}
                onClick={() => turn(i, 1)}
                aria-label={`Dial ${i + 1} up`}
              >
                +
              </button>
              <input
                aria-label={`Dial ${i + 1}`}
                inputMode="numeric"
                maxLength={1}
                disabled={locked}
                value={v}
                onChange={(e) => {
                  const n = e.target.value.replace(/\D/g, "").slice(-1);
                  setDials(dials.map((x, k) => (k === i ? (n === "" ? 0 : Number(n)) : x)));
                }}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    turn(i, 1);
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    turn(i, -1);
                  }
                }}
                className="h-16 w-14 rounded-lg border-2 border-accent bg-background text-center text-3xl font-bold"
              />
              <button
                type="button"
                className={btnPlain}
                disabled={locked}
                onClick={() => turn(i, -1)}
                aria-label={`Dial ${i + 1} down`}
              >
                −
              </button>
            </div>
          ))}
        </div>
      )}

      <div aria-live="polite" className="mt-4 min-h-6 text-lg font-semibold text-accent">
        {solved ? "" : msg}
      </div>

      {!solved && (
        <div className="mt-2 flex flex-wrap gap-3">
          <button type="button" className={btnPrimary} onClick={check}>
            Check
          </button>
          {hints < puzzle.hints.length && (
            <button type="button" className={btnPlain} onClick={() => setHints(hints + 1)}>
              Need a hint?
            </button>
          )}
          {!why && tries < 2 && (
            <button type="button" className={btnPlain} onClick={() => setWhy(true)}>
              Show me the answer
            </button>
          )}
        </div>
      )}

      {hints > 0 && (
        <ul className="mt-4 space-y-2">
          {puzzle.hints.slice(0, hints).map((h, i) => (
            <li key={i} className="rounded-lg bg-background p-3">
              <strong>Hint {i + 1}:</strong> {h}
            </li>
          ))}
        </ul>
      )}

      {showExplanation && (
        <div className="mt-4 rounded-lg border-2 border-border bg-background p-4 text-lg">
          <p className="font-bold">Why</p>
          <p>{puzzle.explanation}</p>
        </div>
      )}

      {solved && (
        <div className="mt-4 space-y-4" role="status">
          <p className="text-xl font-bold text-accent">
            ✔ Solved!{digit ? ` You found the number ${digit}.` : ""}
          </p>
          {puzzle.teachesScam && puzzle.scamLesson ? (
            <div className="rounded-2xl border-4 border-accent bg-background p-5 md:p-6">
              <p className="text-lg font-bold uppercase tracking-wide text-accent">
                Scam rule to remember
              </p>
              <p className="mt-1 text-2xl font-bold">{puzzle.scamLesson}</p>
            </div>
          ) : null}
          <button type="button" className={btnPrimary} onClick={onContinue}>
            {isLast ? "Open the safe" : "Back to the room"}
          </button>
        </div>
      )}
    </section>
  );
}
