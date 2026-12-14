"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

const KEY = "mq:trail:unlocked";
const EVENT = "mq:trail:changed";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function read(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

/** Unlocked stop ids, kept in this browser only. */
export function useUnlocked(validIds: string[]) {
  const raw = useSyncExternalStore(subscribe, read, () => "[]");
  const ids = useMemo(() => {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (x): x is string => typeof x === "string" && validIds.includes(x),
      );
    } catch {
      return [];
    }
  }, [raw, validIds]);

  const unlock = useCallback(
    (id: string) => {
      if (ids.includes(id)) return;
      try {
        window.localStorage.setItem(KEY, JSON.stringify([...ids, id]));
      } catch {
        /* storage blocked: progress just won't be kept */
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [ids],
  );

  return { ids, unlock };
}
