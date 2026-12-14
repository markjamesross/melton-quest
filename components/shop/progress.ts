"use client";

import { useSyncExternalStore } from "react";
import type { Level } from "@/lib/types/messages";

export const LEVELS: { level: Level; name: string; blurb: string }[] = [
  { level: 1, name: "The first post of the day", blurb: "Plain, common messages. A good place to start." },
  { level: 2, name: "Busy morning at the counter", blurb: "Callers and letters that sound more believable." },
  { level: 3, name: "Callers and visitors", blurb: "Phone calls and people at the shop door." },
  { level: 4, name: "The tricky ones", blurb: "Clever messages. Some are real, so take your time." },
];

const PREFIX = "mq:shop:";
const EVENT = "mq:shop:changed";

/** Saved result per level: how many were spotted and how many there were. */
export type LevelResult = { spotted: number; total: number };
export type Progress = Partial<Record<Level, LevelResult>>;

let cache: { raw: string | null; value: Progress } = { raw: null, value: {} };

function read(): Progress {
  const out: Progress = {};
  let raw = "";
  try {
    for (const { level } of LEVELS) {
      const v = window.localStorage.getItem(`${PREFIX}level-${level}`);
      raw += `${level}:${v ?? ""};`;
    }
    if (raw === cache.raw) return cache.value;
    for (const { level } of LEVELS) {
      const v = window.localStorage.getItem(`${PREFIX}level-${level}`);
      if (!v) continue;
      const p = JSON.parse(v) as LevelResult;
      if (typeof p.spotted === "number" && typeof p.total === "number") out[level] = p;
    }
  } catch {
    return cache.value;
  }
  cache = { raw, value: out };
  return out;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const empty: Progress = {};

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => empty);
}

export function saveLevel(level: Level, result: LevelResult) {
  try {
    window.localStorage.setItem(`${PREFIX}level-${level}`, JSON.stringify(result));
  } catch {
    // Storage may be blocked. The game still works without saving.
  }
  window.dispatchEvent(new Event(EVENT));
}
