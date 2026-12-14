"use client";

export interface RoomProgress {
  started: boolean;
  solved: string[];
  finished: boolean;
}

const KEY = "mq:room";
const EMPTY: RoomProgress = { started: false, solved: [], finished: false };
const listeners = new Set<() => void>();

export function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** Returns the raw string so the snapshot is stable between renders. */
export function getRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
}

export function parse(raw: string): RoomProgress {
  if (!raw) return EMPTY;
  try {
    const v = JSON.parse(raw) as Partial<RoomProgress>;
    return {
      started: v.started === true,
      solved: Array.isArray(v.solved) ? v.solved.filter((s) => typeof s === "string") : [],
      finished: v.finished === true,
    };
  } catch {
    return EMPTY;
  }
}

export function save(p: RoomProgress) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(p));
  } catch {
    /* private mode: progress just will not be kept */
  }
  listeners.forEach((l) => l());
}

export function clear() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  listeners.forEach((l) => l());
}
