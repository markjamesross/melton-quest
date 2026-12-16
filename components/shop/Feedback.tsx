import type { ReactNode } from "react";
import type { GameMessage, HelpEntry } from "@/lib/types/messages";

const PHONE = /\b(0\d{3,4}(?: \d{3,4}){1,2}|\d{3,5})\b/g;
/** Numbers that are not ones to ring: the text-only 7726 and the textphone prefix. */
const NOT_RINGABLE = new Set(["7726", "18001"]);

/** Turns phone numbers in help text into tel: links. */
export function withPhoneLinks(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(PHONE)) {
    const num = match[1];
    const at = match.index ?? 0;
    if (NOT_RINGABLE.has(num) || text[at - 1] === "£") continue;
    out.push(text.slice(last, at));
    out.push(
      <a key={at} href={`tel:${num.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center font-semibold underline">
        {num}
      </a>,
    );
    last = at + num.length;
  }
  out.push(text.slice(last));
  return out;
}

export default function Feedback({
  m,
  correct,
  helpEntries,
}: {
  m: GameMessage;
  correct: boolean;
  helpEntries: HelpEntry[];
}) {
  return (
    <div className="mt-6 space-y-5">
      <p className="text-lg">
        {correct
          ? m.isScam
            ? "Well spotted. This one is a scam."
            : "Well done. This one is real."
          : m.isScam
            ? "Not quite, and that is fine. This one is a scam."
            : "Not quite, and that is fine. This one is real."}
      </p>

      {m.isScam && m.redFlags.length > 0 ? (
        <section aria-labelledby="flags-h">
          <h3 id="flags-h" className="text-xl font-bold">
            The warning signs
          </h3>
          <ul className="mt-2 space-y-2">
            {m.redFlags.map((f) => (
              <li key={f} className="flex gap-2 rounded-lg border-2 border-[#b3261e] bg-[#fdecea] px-3 py-2">
                <span aria-hidden="true">🚩</span>
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p>{m.lesson}</p>
      <p className="rounded-lg border-l-4 border-border bg-surface px-4 py-2">
        <span className="font-semibold">Think of it like this: </span>
        {m.comparison}
      </p>

      <section aria-labelledby="rule-h" className="rounded-2xl border-4 border-accent bg-surface p-5 text-center">
        <h3 id="rule-h" className="text-base font-semibold uppercase tracking-wide text-muted">
          Rule to remember
        </h3>
        <p className="mt-1 text-2xl font-bold text-accent">{m.rule}</p>
      </section>

      {helpEntries.length > 0 ? (
        <section aria-labelledby="help-h">
          <h3 id="help-h" className="text-xl font-bold">
            Where to get help
          </h3>
          <ul className="mt-2 space-y-3">
            {helpEntries.map((h) => (
              <li key={h.id} className="rounded-lg border-2 border-border bg-surface p-4">
                <p className="font-semibold">{h.title}</p>
                <p className="mt-1">{withPhoneLinks(h.what)}</p>
                <ul className="mt-2 list-disc space-y-1 pl-6">
                  {h.howTo.map((s) => (
                    <li key={s}>{withPhoneLinks(s)}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
