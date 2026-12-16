"use client";

import { useEffect, useRef } from "react";

export default function ErrorMessage({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  // Keep keyboard focus from being lost when the form that had it is replaced.
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <div ref={ref} tabIndex={-1} role="alert" className="rounded-xl border-2 border-accent bg-surface p-5 focus:outline-4 focus:outline-offset-2 focus:outline-accent">
      <p className="text-lg font-semibold">Sorry, something went wrong.</p>
      <p className="mt-2">{message}</p>
      <p className="mt-2 text-muted">It is not your fault. Please try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 rounded-lg bg-accent px-6 py-2 font-semibold text-accent-text"
      >
        Try again
      </button>
    </div>
  );
}
