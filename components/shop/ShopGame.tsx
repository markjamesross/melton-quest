"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import messagesJson from "@/content/messages.json";
import helpJson from "@/content/help.json";
import type { GameMessage, HelpEntry, Level } from "@/lib/types/messages";
import { Channel, spokenMessage } from "./Channels";
import Feedback from "./Feedback";
import { LEVELS, saveLevel, useProgress } from "./progress";

const MESSAGES = messagesJson as GameMessage[];
const HELP = new Map((helpJson as HelpEntry[]).map((h) => [h.id, h]));

type Answer = "real" | "scam";
type View =
  | { screen: "start" }
  | { screen: "play"; level: Level; index: number; answers: boolean[]; picked: Answer | null }
  | { screen: "summary"; level: Level; answers: boolean[] };

const btn =
  "inline-flex min-h-[56px] items-center justify-center rounded-xl px-6 py-3 text-xl font-bold focus-visible:outline-offset-4";

function Bunting() {
  return (
    <svg aria-hidden="true" viewBox="0 0 400 30" preserveAspectRatio="none" className="h-6 w-full">
      {Array.from({ length: 10 }).map((_, i) => (
        <polygon key={i} points={`${i * 40 + 2},2 ${i * 40 + 38},2 ${i * 40 + 20},28`} fill={["#8a2f12", "#c9a77c", "#2f6b3a", "#e8b04a"][i % 4]} />
      ))}
    </svg>
  );
}

export default function ShopGame() {
  const progress = useProgress();
  const [view, setView] = useState<View>({ screen: "start" });
  const headingRef = useRef<HTMLHeadingElement>(null);
  const feedbackRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  const levelMessages = useMemo(
    () => (view.screen === "start" ? [] : MESSAGES.filter((m) => m.level === view.level)),
    [view],
  );

  // Move focus after the view changes: to the feedback once answered, else to the page heading.
  const picked = view.screen === "play" ? view.picked : null;
  const key = view.screen === "play" ? `${view.level}-${view.index}` : view.screen;
  useEffect(() => {
    if (!moved.current) {
      moved.current = true;
      return;
    }
    if (picked) feedbackRef.current?.focus();
    else headingRef.current?.focus();
  }, [key, picked]);

  function start(level: Level) {
    setView({ screen: "play", level, index: 0, answers: [], picked: null });
  }

  if (view.screen === "start") {
    const done = LEVELS.filter((l) => progress[l.level]).length;
    return (
      <div className="mx-auto max-w-3xl">
        <div className="overflow-hidden rounded-2xl border-2 border-border bg-surface">
          <Bunting />
          <Photo id="scenes/shop" shape="banner" className="px-4 pt-4" priority />
          <div className="p-5 sm:p-8">
            <h1 ref={headingRef} tabIndex={-1} className="text-4xl font-bold">
              The Pie Shop: Spot the Scam
            </h1>
            <p className="mt-3 text-lg">
              June runs a little pie shop called Rose &amp; Crust, here in Melton. It is a made-up shop, but the
              messages are the kind real people get. Texts, emails, phone calls, letters and people at the door keep
              arriving.
            </p>
            <p className="mt-3 text-lg">Help June decide which ones are real, and which are scams. Take as long as you like.</p>
            <div className="mt-3">
              <ReadAloud text="June runs a little pie shop called Rose and Crust, here in Melton. It is a made-up shop, but the messages are the kind real people get. Help June decide which ones are real, and which are scams. Take as long as you like." />
            </div>
          </div>
        </div>

        <section aria-labelledby="levels-h" className="mt-8">
          <h2 id="levels-h" className="text-2xl font-bold">
            Choose a level
          </h2>
          <p className="mt-1 text-muted" aria-live="polite">
            {done === 0 ? "No levels finished yet." : `${done} of ${LEVELS.length} levels finished.`}
          </p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {LEVELS.map((l) => {
              const r = progress[l.level];
              return (
                <li key={l.level}>
                  <button
                    type="button"
                    onClick={() => start(l.level)}
                    className="flex h-full w-full flex-col items-start rounded-2xl border-2 border-border bg-surface p-5 text-left hover:border-accent"
                  >
                    <span className="text-xl font-bold text-accent">
                      Level {l.level}: {l.name}
                    </span>
                    <span className="mt-1">{l.blurb}</span>
                    <span className="mt-2 font-semibold">
                      {r ? `✔ Finished. You spotted ${r.spotted} of ${r.total}.` : "Not played yet"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    );
  }

  const info = LEVELS.find((l) => l.level === view.level)!;

  if (view.screen === "summary") {
    const spotted = view.answers.filter(Boolean).length;
    const total = view.answers.length;
    const rules = Array.from(new Set(levelMessages.map((m) => m.rule)));
    const next = view.level < 4 ? ((view.level + 1) as Level) : null;
    return (
      <div className="mx-auto max-w-3xl">
        <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold">
          Level {view.level} finished
        </h1>
        <p className="mt-3 text-xl" aria-live="polite">
          You spotted {spotted} of {total}. Thank you for helping June.
        </p>
        <p className="mt-1 text-muted">
          {spotted === total ? "Every one. Lovely work." : "Every message is a chance to learn. There is no pass or fail."}
        </p>
        <section aria-labelledby="rules-h" className="mt-6 rounded-2xl border-4 border-accent bg-surface p-5">
          <h2 id="rules-h" className="text-2xl font-bold">
            Rules to remember
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
            {rules.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </section>
        <div className="mt-8 flex flex-wrap gap-3">
          {next ? (
            <button type="button" onClick={() => start(next)} className={`${btn} bg-accent text-accent-text`}>
              Next level
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => start(view.level)}
            className={`${btn} border-2 border-accent bg-surface text-accent`}
          >
            Try this level again
          </button>
          <button
            type="button"
            onClick={() => setView({ screen: "start" })}
            className={`${btn} border-2 border-border bg-surface`}
          >
            Back to the shop
          </button>
        </div>
      </div>
    );
  }

  const m = levelMessages[view.index];
  const total = levelMessages.length;
  const correct = picked ? (picked === "scam") === m.isScam : false;
  const helpEntries = m.help.map((id) => HELP.get(id)).filter((h): h is HelpEntry => Boolean(h));

  function answer(a: Answer) {
    if (view.screen !== "play" || view.picked) return;
    setView({ ...view, picked: a, answers: [...view.answers, (a === "scam") === m.isScam] });
  }

  function next() {
    if (view.screen !== "play") return;
    if (view.index + 1 >= total) {
      saveLevel(view.level, { spotted: view.answers.filter(Boolean).length, total });
      setView({ screen: "summary", level: view.level, answers: view.answers });
    } else {
      setView({ ...view, index: view.index + 1, picked: null });
    }
  }

  const last = view.index + 1 >= total;
  const feedbackText = picked
    ? `${correct ? "Well done." : "Not quite."} This one is ${m.isScam ? "a scam" : "real"}. ${m.isScam ? m.redFlags.join(". ") + ". " : ""}${m.lesson} ${m.comparison} Rule to remember: ${m.rule}`
    : "";

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-muted">
        Level {view.level}: {info.name}
      </p>
      <h1 ref={headingRef} tabIndex={-1} className="mt-1 text-3xl font-bold">
        Message {view.index + 1} of {total}
      </h1>
      <div className="mt-4">
        <Channel m={m} />
      </div>
      <div className="mt-3">
        <ReadAloud text={spokenMessage(m)} />
      </div>

      {!picked ? (
        <div className="mt-8">
          <p className="text-xl font-semibold">Is this message real, or a scam?</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <button type="button" onClick={() => answer("real")} className={`${btn} bg-[#2f6b3a] text-white`}>
              Looks real
            </button>
            <button type="button" onClick={() => answer("scam")} className={`${btn} bg-accent text-accent-text`}>
              Looks like a scam
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-8 rounded-2xl border-2 border-border bg-background p-4 sm:p-6" aria-live="polite">
          <h2 ref={feedbackRef} tabIndex={-1} className="text-2xl font-bold">
            {correct ? "That is right" : "Not quite"}
          </h2>
          <p className="mt-1 text-muted">You said: {picked === "real" ? "Looks real" : "Looks like a scam"}.</p>
          <Feedback m={m} correct={correct} helpEntries={helpEntries} />
          <div className="mt-4">
            <ReadAloud text={feedbackText} />
          </div>
          <div className="mt-6">
            <button type="button" onClick={next} className={`${btn} bg-accent text-accent-text`}>
              {last ? "See how you did" : "Next message"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
