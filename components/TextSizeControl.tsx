"use client";

import { useSyncExternalStore } from "react";

export type TextSize = "normal" | "large" | "xlarge";

const KEY = "mq-text-size";
const SIZES: { value: TextSize; label: string }[] = [
  { value: "normal", label: "Normal" },
  { value: "large", label: "Large" },
  { value: "xlarge", label: "Extra large" },
];

const listeners = new Set<() => void>();

function readSize(): TextSize {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "large" || v === "xlarge") return v;
  } catch {
    // Storage blocked: use the normal size.
  }
  return "normal";
}

function applySize(size: TextSize) {
  const cl = document.documentElement.classList;
  cl.remove("text-size-large", "text-size-xlarge");
  if (size !== "normal") cl.add(`text-size-${size}`);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

function setSize(size: TextSize) {
  try {
    window.localStorage.setItem(KEY, size);
  } catch {
    // Ignore: the size still applies for this visit.
  }
  applySize(size);
  listeners.forEach((l) => l());
}

/** Inline script run before paint so the saved size shows without a flash. */
export const TEXT_SIZE_INIT_SCRIPT = `try{var s=localStorage.getItem("${KEY}");if(s==="large"||s==="xlarge"){document.documentElement.classList.add("text-size-"+s)}}catch(e){}`;

export default function TextSizeControl() {
  const size = useSyncExternalStore(subscribe, readSize, () => "normal" as TextSize);

  return (
    <div role="group" aria-label="Text size" className="flex flex-wrap items-center gap-2">
      <span className="font-semibold">Text size:</span>
      {SIZES.map((s) => (
        <button
          key={s.value}
          type="button"
          aria-pressed={size === s.value}
          onClick={() => setSize(s.value)}
          className={`rounded-lg border-2 border-accent px-4 py-1 font-semibold ${
            size === s.value
              ? "bg-accent text-accent-text"
              : "bg-surface text-accent"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}
