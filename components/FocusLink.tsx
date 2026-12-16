"use client";

import type { ReactNode } from "react";

/** In-page link that scrolls to a heading and moves keyboard focus onto it (the heading needs tabIndex={-1}). */
export default function FocusLink({
  targetId,
  children,
  className = "",
}: {
  targetId: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <a
      href={`#${targetId}`}
      className={`inline-flex min-h-11 items-center underline ${className}`}
      onClick={(e) => {
        const el = document.getElementById(targetId);
        if (!el) return;
        e.preventDefault();
        el.focus();
        el.scrollIntoView({ block: "start" });
        window.history.replaceState(null, "", `#${targetId}`);
      }}
    >
      {children}
    </a>
  );
}
