"use client";

import { useRef, useSyncExternalStore } from "react";
import ReadAloud from "@/components/ReadAloud";
import helpJson from "@/content/photohelp.json";
import type { HelpSource, PhotoHelpContent, PhoneHelp } from "@/lib/types/photohelp";

const help = helpJson as PhotoHelpContent;

type PhoneId = PhoneHelp["id"];
const KEY = "mq:photo-help-phone";
const listeners = new Set<() => void>();

function guessPhone(): PhoneId {
  return /android/i.test(navigator.userAgent) ? "android" : "iphone";
}

function readPhone(): PhoneId {
  try {
    const v = window.localStorage.getItem(KEY);
    if (v === "iphone" || v === "android") return v;
  } catch {
    // Storage blocked: guess from the phone instead.
  }
  return guessPhone();
}

function choosePhone(id: PhoneId) {
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    // Storage blocked: the choice lasts until the page is closed.
  }
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

/** A plain drawing of a phone. The round button stands for the Shutter button. No brand logos. */
function PhoneDiagram({ label }: { label: string }) {
  return (
    <svg viewBox="0 0 120 200" role="img" aria-label={label} className="mx-auto h-40 w-auto">
      <rect x="10" y="4" width="100" height="192" rx="16" fill="var(--color-surface)" stroke="var(--color-accent)" strokeWidth="4" />
      <rect x="20" y="22" width="80" height="116" rx="6" fill="var(--color-background)" stroke="var(--color-border)" strokeWidth="2" />
      <ellipse cx="60" cy="80" rx="22" ry="14" fill="none" stroke="var(--color-muted)" strokeWidth="3" />
      <circle cx="60" cy="165" r="17" fill="none" stroke="var(--color-accent)" strokeWidth="5" />
      <circle cx="60" cy="165" r="10" fill="var(--color-accent)" />
    </svg>
  );
}

function Sources({ sources, verified, note }: { sources?: HelpSource[]; verified?: boolean; note?: string }) {
  if (!sources || sources.length === 0) return null;
  return (
    <details className="mt-1 text-base text-muted">
      <summary className="inline-flex min-h-11 cursor-pointer items-center underline">
        {verified ? "Where this comes from" : "Where this comes from (not fully checked)"}
      </summary>
      {note && <p className="mt-1">{note}</p>}
      <ul className="mt-1 list-disc pl-6">
        {sources.map((s) => (
          <li key={s.url}>
            <a className="underline" href={s.url} target="_blank" rel="noopener noreferrer">
              {s.title}
            </a>
            , {s.publisher}
          </li>
        ))}
      </ul>
    </details>
  );
}

export default function PhotoHelp() {
  const phone = useSyncExternalStore(subscribe, readPhone, () => "iphone" as PhoneId);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = help.phones.find((p) => p.id === phone) ?? help.phones[0];

  function onKey(e: React.KeyboardEvent, index: number) {
    const last = help.phones.length - 1;
    let next = -1;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") next = index === last ? 0 : index + 1;
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = index === 0 ? last : index - 1;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = last;
    if (next < 0) return;
    e.preventDefault();
    const p = help.phones[next];
    choosePhone(p.id);
    tabRefs.current[p.id]?.focus();
  }

  const spoken = [
    help.intro.title,
    current.name,
    ...current.steps.map((s, i) => `Step ${i + 1}. ${s.text}`),
    current.alternative.title + ". " + current.alternative.text,
    help.tips.map((t) => `${t.title}. ${t.text}`).join(" "),
    help.privacy.title + ". " + help.privacy.text,
  ].join(" ");

  return (
    <>
      <p className="mt-4">
        <a href="#take-photo" className="inline-flex min-h-11 items-center text-lg underline">
          Skip the help and go to the photo buttons
        </a>
      </p>

      <section aria-labelledby="why-this-page" className="mt-4 rounded-2xl border-2 border-accent bg-surface p-5">
        <h2 id="why-this-page" className="text-2xl font-bold">
          {help.why.title}
        </h2>
        <p className="mt-2 text-xl">{help.why.text}</p>
        <ul className="mt-3 list-disc space-y-2 pl-6 text-lg">
          {help.why.facts.map((f) => (
            <li key={f.id}>
              {f.text}
              <Sources sources={f.sources} verified={f.verified} note={f.note} />
            </li>
          ))}
        </ul>
        <div className="mt-3">
          <ReadAloud text={help.readAloud} />
        </div>
      </section>

      <section aria-labelledby="how-to-photo" className="mt-6 rounded-2xl border-2 border-border bg-surface p-5">
        <h2 id="how-to-photo" className="text-2xl font-bold">
          {help.intro.title}
        </h2>
        <p className="mt-2 text-xl">{help.intro.text}</p>

        <div role="tablist" aria-label="Which phone do you have?" className="mt-4 flex flex-col gap-3 sm:flex-row">
          {help.phones.map((p, i) => {
            const selected = p.id === current.id;
            return (
              <button
                key={p.id}
                ref={(el) => {
                  tabRefs.current[p.id] = el;
                }}
                type="button"
                role="tab"
                id={`phone-tab-${p.id}`}
                aria-selected={selected}
                aria-controls={`phone-panel-${p.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => choosePhone(p.id)}
                onKeyDown={(e) => onKey(e, i)}
                className={`min-h-12 w-full rounded-xl border-2 border-accent px-5 py-3 text-xl font-bold sm:flex-1 ${
                  selected ? "bg-accent text-accent-text" : "bg-background text-accent"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`phone-panel-${current.id}`}
          aria-labelledby={`phone-tab-${current.id}`}
          tabIndex={0}
          className="mt-4 focus:outline-4 focus:outline-offset-4 focus:outline-accent"
        >
          <PhoneDiagram label={`A drawing of an ${current.id === "iphone" ? "iPhone" : "Android phone"}. The round button at the bottom is the Shutter button.`} />
          <h3 className="mt-3 text-xl font-bold">Steps for an {current.name}</h3>
          <ol className="mt-2 list-decimal space-y-3 pl-7 text-xl">
            {current.steps.map((s) => (
              <li key={s.id}>
                {s.text}
                <Sources sources={s.sources} verified={s.verified} note={s.note} />
              </li>
            ))}
          </ol>

          <div className="mt-5 rounded-xl border-2 border-border bg-background p-4">
            <h3 className="text-xl font-bold">{current.alternative.title}</h3>
            <p className="mt-2 text-lg">{current.alternative.text}</p>
            <Sources
              sources={current.alternative.sources}
              verified={current.alternative.verified}
              note={current.alternative.note}
            />
          </div>

          <details className="mt-4 rounded-xl border-2 border-border bg-background p-4">
            <summary className="min-h-11 cursor-pointer text-xl font-bold">{current.blocked.title}</summary>
            <p className="mt-2 text-lg">{current.blocked.text}</p>
            <ol className="mt-2 list-decimal space-y-2 pl-7 text-lg">
              {current.blocked.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            {current.blocked.verified === false && current.blocked.note && (
              <p className="mt-2 text-base text-muted">{current.blocked.note}</p>
            )}
            <Sources sources={current.blocked.sources} verified={current.blocked.verified} />
          </details>
        </div>
        <p className="mt-3 text-base text-muted">
          Phones are a little different from each other. Your screen may not look exactly the same.
        </p>
        <div className="mt-3">
          <ReadAloud text={spoken} />
        </div>
      </section>

      <section aria-labelledby="photo-tips" className="mt-6 rounded-2xl border-2 border-border bg-surface p-5">
        <h2 id="photo-tips" className="text-2xl font-bold">
          Tips for a good photo
        </h2>
        <ul className="mt-3 space-y-2 text-lg">
          {help.tips.map((t) => (
            <li key={t.id}>
              <strong>{t.title}.</strong> {t.text}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-lg">
          <strong>{help.privacy.title}.</strong> {help.privacy.text}
        </p>
      </section>

      <section aria-labelledby="photo-trouble" className="mt-6 rounded-2xl border-2 border-border bg-surface p-5">
        <h2 id="photo-trouble" className="text-2xl font-bold">
          {help.trouble.title}
        </h2>
        <ul className="mt-3 space-y-2 text-lg">
          {help.trouble.items.map((t) => (
            <li key={t.id}>
              <strong>{t.title}.</strong> {t.text}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
