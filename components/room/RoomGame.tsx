"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import type { PuzzlesFile } from "@/lib/types/puzzles";
import PuzzleView from "./PuzzleView";
import SafeSvg from "./SafeSvg";
import { RoomIcon } from "./icons";
import { clear, getRaw, parse, save, subscribe } from "./store";

const btnPrimary =
  "rounded-xl border-2 border-accent bg-accent px-6 py-3 text-xl font-semibold text-accent-text min-h-[52px]";

export default function RoomGame({ data }: { data: PuzzlesFile }) {
  const raw = useSyncExternalStore(subscribe, getRaw, () => "");
  const hydrated = useSyncExternalStore(subscribe, () => true, () => false);
  const progress = parse(raw);
  const { room, puzzles } = data;
  const sorted = [...puzzles].sort((a, b) => a.order - b.order);
  const firstUnsolved = sorted.find((p) => !progress.solved.includes(p.id));
  const [openId, setOpenId] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const digitsPuzzles = sorted.filter((p) => p.codeDigit);
  const digits = digitsPuzzles.map((p) => (progress.solved.includes(p.id) ? p.codeDigit! : null));

  useEffect(() => {
    if (openId) panelRef.current?.querySelector<HTMLElement>("[data-puzzle-heading]")?.focus();
  }, [openId]);

  if (!hydrated) {
    // Shown before the page wakes up, and when JavaScript is off, so the page is never blank.
    return (
      <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
        <Photo id="scenes/room" shape="banner" priority />
        <h1 className="text-3xl font-bold md:text-4xl">{room.title}</h1>
        <p className="text-xl">{room.intro}</p>
        <noscript>
          <p className="text-xl font-semibold">The escape room needs JavaScript switched on in your browser.</p>
        </noscript>
      </div>
    );
  }

  if (!progress.started) {
    return (
      <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
        <Photo id="scenes/room" shape="banner" priority />
        <h1 className="text-3xl font-bold md:text-4xl">{room.title}</h1>
        <p className="text-xl">{room.intro}</p>
        <ReadAloud text={`${room.title}. ${room.intro}`} />
        <SafeSvg digits={[null, null, null, null]} className="mx-auto w-64 max-w-full" />
        <button
          type="button"
          className={btnPrimary}
          onClick={() => save({ started: true, solved: [], finished: false })}
        >
          Start
        </button>
      </div>
    );
  }

  if (progress.finished) {
    const lessons = sorted.filter((p) => p.teachesScam && p.scamLesson);
    return (
      <div className="mx-auto max-w-3xl space-y-5 p-4 md:p-8">
        <h1 className="text-3xl font-bold md:text-4xl">The safe is open!</h1>
        <SafeSvg digits={room.safeCode.split("")} open className="mx-auto w-72 max-w-full" />
        <p className="text-xl">{room.finish}</p>
        <ReadAloud text={room.finish} />
        <section aria-labelledby="rules-title" className="rounded-2xl border-4 border-accent bg-surface p-5">
          <h2 id="rules-title" className="text-2xl font-bold">
            Scam rules you learned
          </h2>
          <ul className="mt-3 list-disc space-y-3 pl-6 text-lg">
            {lessons.map((p) => (
              <li key={p.id}>{p.scamLesson}</li>
            ))}
          </ul>
        </section>
        <button
          type="button"
          className={btnPrimary}
          onClick={() => {
            setOpenId(null);
            clear();
          }}
        >
          Play again
        </button>
      </div>
    );
  }

  const open = sorted.find((p) => p.id === openId) ?? null;
  const solvedCount = progress.solved.length;

  function solve(id: string) {
    const solved = progress.solved.includes(id) ? progress.solved : [...progress.solved, id];
    save({ ...progress, solved });
  }

  function cont(id: string) {
    const last = sorted[sorted.length - 1].id === id;
    if (last) {
      save({ ...progress, finished: true });
      setOpenId(null);
    } else {
      setOpenId(null);
    }
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5 p-4 md:p-8">
      <h1 className="text-3xl font-bold">{room.title}</h1>
      <p className="text-lg" aria-live="polite">
        {solvedCount} of {sorted.length} puzzles solved. No clock, take your time.
      </p>

      {open ? (
        <div ref={panelRef} className="space-y-3">
          <button
            type="button"
            className="rounded-xl border-2 border-accent bg-surface px-4 py-2 text-lg font-semibold text-accent"
            onClick={() => setOpenId(null)}
          >
            ← Back to the room
          </button>
          <PuzzleView
            key={open.id}
            puzzle={open}
            solved={progress.solved.includes(open.id)}
            digit={open.codeDigit}
            onSolved={() => solve(open.id)}
            onContinue={() => cont(open.id)}
            isLast={open.id === sorted[sorted.length - 1].id}
          />
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border-2 border-border bg-surface p-4">
            <SafeSvg digits={digits} className="w-40 max-w-full" />
            <p className="flex-1 text-lg">
              Safe code so far:{" "}
              <strong className="tracking-widest">
                {digits.map((d) => d ?? "_").join(" ")}
              </strong>
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-2">
            {sorted.map((p) => {
              const done = progress.solved.includes(p.id);
              const lockedItem = !done && p.id !== firstUnsolved?.id;
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    disabled={lockedItem}
                    onClick={() => setOpenId(p.id)}
                    className={`flex h-full w-full items-center gap-4 rounded-2xl border-2 p-4 text-left text-lg ${
                      done
                        ? "border-accent bg-background"
                        : lockedItem
                          ? "border-border bg-surface opacity-60"
                          : "border-accent bg-surface"
                    }`}
                  >
                    <RoomIcon id={p.id} />
                    <span className="flex-1">
                      <span className="block font-bold">{p.title}</span>
                      <span className="block text-muted">
                        {done
                          ? `✔ Solved${p.codeDigit ? `. Number: ${p.codeDigit}` : ""}`
                          : lockedItem
                            ? "Locked. Solve the one before first."
                            : "Tap to look"}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
