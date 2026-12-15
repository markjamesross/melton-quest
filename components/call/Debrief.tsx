"use client";
import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";
import { withPhoneLinks } from "@/components/shop/Feedback";
import helpJson from "@/content/help.json";
import messagesJson from "@/content/messages.json";
import type { GameMessage, HelpEntry } from "@/lib/types/messages";
import Handset from "./Handset";

const HELP = new Map((helpJson as HelpEntry[]).map((h) => [h.id, h]));
const LESSONS = new Map((messagesJson as GameMessage[]).map((m) => [m.id, m]));

export interface DebriefData {
  tacticsUsed: string[];
  wentWell: string[];
  rule: string;
  lessonIds: string[];
  helpIds: string[];
  note?: string;
}

const buttonClass = "inline-flex items-center justify-center rounded-xl px-6 py-3 text-xl font-bold";

export default function Debrief({ d, onAgain }: { d: DebriefData; onAgain: () => void }) {
  const lessons = d.lessonIds.map((id) => LESSONS.get(id)).filter((m): m is GameMessage => !!m).slice(0, 3);
  const help = d.helpIds.map((id) => HELP.get(id)).filter((h): h is HelpEntry => !!h).slice(0, 3);
  const spoken = [
    "The call is over.",
    ...d.wentWell,
    "What the caller tried.",
    ...d.tacticsUsed,
    d.note ?? "",
    "Rule to remember. " + d.rule,
  ].join(" ");

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4 rounded-2xl border-2 border-border bg-surface p-5">
        <Handset className="h-16 w-16 shrink-0" />
        <div>
          <h2 className="text-3xl font-bold">The call is over</h2>
          <p className="mt-1 text-lg">That was practice, so nothing bad happened. Here is what we noticed.</p>
        </div>
      </header>

      <ReadAloud text={spoken} />

      <section aria-label="What went well" className="rounded-2xl border-2 border-[#2f6b3a] bg-[#e6f3e8] p-5 text-[#1a4424]">
        <h3 className="text-2xl font-bold">What you did well</h3>
        <ul className="mt-2 list-disc space-y-2 pl-6 text-lg">
          {d.wentWell.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      {d.note && (
        <p role="note" className="rounded-2xl border-2 border-[#8a5a00] bg-[#fff4d6] p-5 text-lg text-[#4d3200]">
          {d.note}
        </p>
      )}

      <section aria-label="What the caller tried" className="rounded-2xl border-2 border-border bg-surface p-5">
        <h3 className="text-2xl font-bold">What the caller tried</h3>
        <ul className="mt-2 list-disc space-y-2 pl-6 text-lg">
          {d.tacticsUsed.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section aria-label="Rule to remember" className="rounded-2xl border-2 border-accent bg-surface p-5">
        <h3 className="text-2xl font-bold">One rule to remember</h3>
        <p className="mt-2 text-xl font-semibold">{d.rule}</p>
      </section>

      {lessons.length > 0 && (
        <section aria-label="Lessons" className="rounded-2xl border-2 border-border bg-surface p-5">
          <h3 className="text-2xl font-bold">Learn more</h3>
          <ul className="mt-2 space-y-3 text-lg">
            {lessons.map((m) => (
              <li key={m.id}>
                <span className="font-semibold">{m.rule}</span>
              </li>
            ))}
          </ul>
          <Link href="/shop" className={`${buttonClass} mt-4 w-full border-2 border-accent bg-background text-accent`}>
            Practise in the Pie Shop game
          </Link>
        </section>
      )}

      {help.length > 0 && (
        <section aria-label="Where to get help" className="rounded-2xl border-2 border-border bg-surface p-5">
          <h3 className="text-2xl font-bold">If a call like this is real</h3>
          <ul className="mt-3 space-y-3">
            {help.map((h) => (
              <li key={h.id} className="rounded-lg border-2 border-border bg-background p-4">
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
      )}

      <p className="text-base text-muted">This call was not recorded and nothing from it is kept.</p>
      <button type="button" onClick={onAgain} className={`${buttonClass} w-full bg-accent text-accent-text`}>
        Try another call
      </button>
    </div>
  );
}
