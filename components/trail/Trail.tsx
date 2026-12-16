"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import type { Stop } from "@/lib/types/stops";
import TrailMap, { MAP_AVAILABLE } from "./TrailMap";
import { describeDistance, distanceMetres } from "./geo";
import { useUnlocked } from "./useUnlocked";

type Check =
  | { state: "idle" }
  | { state: "asking" }
  | { state: "near" }
  | { state: "far"; metres: number }
  | { state: "failed" };

export default function Trail({ stops }: { stops: Stop[] }) {
  const ordered = useMemo(
    () => [...stops].sort((a, b) => a.order - b.order),
    [stops],
  );
  const ids = useMemo(() => ordered.map((s) => s.id), [ordered]);
  const { ids: unlocked, unlock } = useUnlocked(ids);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [check, setCheck] = useState<Check>({ state: "idle" });
  const detailRef = useRef<HTMLElement>(null);
  const [pick, setPick] = useState(0);

  const selected = ordered.find((s) => s.id === selectedId) ?? null;
  const done = unlocked.length;
  const total = ordered.length;
  const allDone = done === total && total > 0;

  function select(id: string) {
    setSelectedId(id);
    setCheck({ state: "idle" });
    setPick((n) => n + 1);
  }

  // After the chosen stop has rendered: bring its details into view and move focus to its heading.
  useEffect(() => {
    if (pick === 0) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    detailRef.current?.scrollIntoView({
      block: "start",
      behavior: calm ? "auto" : "smooth",
    });
    document.getElementById("stop-detail-heading")?.focus({ preventScroll: true });
  }, [pick]);

  function checkLocation(stop: Stop) {
    if (!("geolocation" in navigator)) {
      setCheck({ state: "failed" });
      return;
    }
    setCheck({ state: "asking" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const m = distanceMetres(
          { lat: pos.coords.latitude, lon: pos.coords.longitude },
          stop,
        );
        setCheck(m <= stop.radiusMetres ? { state: "near" } : { state: "far", metres: m });
      },
      () => setCheck({ state: "failed" }),
      { maximumAge: 60000, timeout: 15000 },
    );
  }

  return (
    <div>
      <section
        aria-labelledby="progress-heading"
        className="rounded-2xl border-2 border-border bg-surface p-4"
      >
        <h2 id="progress-heading" className="text-xl font-bold">
          You have unlocked {done} of {total}
        </h2>
        <progress
          className="mt-2 block h-5 w-full accent-[var(--accent)]"
          value={done}
          max={total}
          aria-label={`Stops unlocked: ${done} of ${total}`}
        />
        {allDone ? (
          <p className="mt-3 text-lg font-semibold" role="status">
            Well done! You have walked the whole Pie Trail and unlocked all {total} tips.
            You now know six ways to spot a scam. Share them with a friend.
          </p>
        ) : null}
      </section>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div>
          {MAP_AVAILABLE ? (
            <TrailMap
              stops={ordered}
              selectedId={selectedId}
              unlockedIds={unlocked}
              onSelect={select}
            />
          ) : (
            <p className="rounded-2xl border-2 border-border bg-surface p-4">
              The map is not switched on here today. That is fine: the list of
              stops works just as well, and you can play it from your armchair.
            </p>
          )}
          <p className="mt-2 text-sm text-muted">
            The map is a helper. Everything on this page also works from the list.
          </p>
          <section
            ref={detailRef}
            aria-live="polite"
            aria-label="Stop details"
            className="mt-4 scroll-mt-4 rounded-2xl border-2 border-accent bg-surface p-4"
          >
            {selected ? (
              <StopDetail
                key={selected.id}
                stop={selected}
                isUnlocked={unlocked.includes(selected.id)}
                onUnlock={() => unlock(selected.id)}
                check={check}
                onCheck={() => checkLocation(selected)}
              />
            ) : (
              <p className="text-lg">
                Choose a stop from the list{MAP_AVAILABLE ? " or the map" : ""} to
                read its story.
              </p>
            )}
          </section>
        </div>

        <ol className="m-0 flex list-none flex-col gap-4 p-0" aria-label="Trail stops in walking order">
          {ordered.map((s, i) => {
            const next = ordered[i + 1];
            const isOpen = unlocked.includes(s.id);
            const isSel = s.id === selectedId;
            return (
              <li
                key={s.id}
                className={`overflow-hidden rounded-2xl border-2 bg-surface ${
                  isSel ? "border-accent" : "border-border"
                }`}
              >
                <Photo id={`stops/${s.id}`} shape="card" className="p-3 pb-0" />
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-text"
                    >
                      {s.order}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xl font-bold">
                        <span className="sr-only">Stop {s.order}: </span>
                        {s.name}
                      </h3>
                      <p className="text-muted">{s.address}</p>
                    </div>
                  </div>
                  <p className="mt-2">
                    {next
                      ? `About ${describeDistance(distanceMetres(s, next))} in a straight line to the next stop.`
                      : "This is the last stop."}
                  </p>
                  <p className="mt-2">
                    <span
                      className={`inline-block rounded-full border-2 px-3 py-0.5 font-semibold ${
                        isOpen ? "border-accent text-accent" : "border-border"
                      }`}
                    >
                      {isOpen ? "✓ Unlocked" : "Tap I'm here to unlock"}
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => select(s.id)}
                    aria-pressed={isSel}
                    className="mt-3 min-h-12 rounded-lg border-2 border-accent bg-accent px-5 py-2 text-lg font-semibold text-accent-text"
                  >
                    {isSel ? "Showing this stop" : "Read about this stop"}
                    <span className="sr-only">: {s.name}</span>
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function StopDetail({
  stop,
  isUnlocked,
  onUnlock,
  check,
  onCheck,
}: {
  stop: Stop;
  isUnlocked: boolean;
  onUnlock: () => void;
  check: Check;
  onCheck: () => void;
}) {
  const lessonRef = useRef<HTMLHeadingElement>(null);
  const wasUnlocked = useRef(isUnlocked);
  useEffect(() => {
    if (isUnlocked && !wasUnlocked.current) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      lessonRef.current?.scrollIntoView({
        block: "nearest",
        behavior: calm ? "auto" : "smooth",
      });
      lessonRef.current?.focus({ preventScroll: true });
    }
    wasUnlocked.current = isUnlocked;
  }, [isUnlocked]);
  const lessonText = `${stop.lesson.title}. ${stop.lesson.text} ${stop.lesson.comparison} Remember: ${stop.lesson.rule}`;
  return (
    <div>
      <h2
        id="stop-detail-heading"
        tabIndex={-1}
        className="text-2xl font-bold focus:outline-4 focus:outline-offset-2 focus:outline-accent"
      >
        Stop {stop.order}: {stop.name}
      </h2>
      <p className="mt-3 text-lg leading-relaxed">{stop.story}</p>
      <p className="mt-3 rounded-lg bg-background p-3">
        <strong>Fun fact: </strong>
        {stop.funFact}
      </p>
      <p className="mt-3 text-muted">
        <strong>Getting there: </strong>
        {stop.accessNote}
      </p>

      {!isUnlocked ? (
        <div className="mt-5">
          <p className="text-lg">
            When you are at this stop, press the button to unlock its safety tip.
            You can also do this from home.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onUnlock}
              className="min-h-12 rounded-lg bg-accent px-6 py-2 text-lg font-bold text-accent-text"
            >
              I&apos;m here
            </button>
            <button
              type="button"
              onClick={onCheck}
              disabled={check.state === "asking"}
              className="min-h-12 rounded-lg border-2 border-accent bg-surface px-6 py-2 text-lg font-semibold text-accent"
            >
              {check.state === "asking" ? "Checking..." : "Check my location"}
            </button>
          </div>
          <p className="mt-2 text-sm text-muted">
            Checking your location is optional. Your phone will ask first. We
            look at it once, on your own device, and never save it or send it
            anywhere.
          </p>
          <p role="status" className="mt-2">
            {check.state === "near"
              ? "You are at this stop. Press \u201CI\u2019m here\u201D to unlock the tip."
              : check.state === "far"
                ? `You look to be about ${describeDistance(check.metres)} away. That is fine. You can still press \u201CI\u2019m here\u201D and read the tip from home.`
                : check.state === "failed"
                  ? "We could not find your location. That is fine. You can still press \u201CI\u2019m here\u201D."
                  : ""}
          </p>
        </div>
      ) : (
        <section
          aria-labelledby={`lesson-${stop.id}`}
          className="mt-5 rounded-2xl border-2 border-accent bg-background p-4"
        >
          <h3
            id={`lesson-${stop.id}`}
            ref={lessonRef}
            tabIndex={-1}
            className="scroll-mt-4 text-xl font-bold focus:outline-4 focus:outline-offset-2 focus:outline-accent"
          >
            Safety tip: {stop.lesson.title}
          </h3>
          <p className="mt-2 text-lg leading-relaxed">{stop.lesson.text}</p>
          <p className="mt-2 text-lg leading-relaxed">{stop.lesson.comparison}</p>
          <p className="mt-4 rounded-xl bg-accent p-4 text-2xl font-bold leading-snug text-accent-text">
            {stop.lesson.rule}
          </p>
          <div className="mt-3">
            <ReadAloud text={lessonText} />
          </div>
        </section>
      )}
    </div>
  );
}
