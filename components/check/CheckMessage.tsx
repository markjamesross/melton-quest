"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import ErrorMessage from "@/components/ErrorMessage";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import { withPhoneLinks } from "@/components/shop/Feedback";
import helpJson from "@/content/help.json";
import type { HelpEntry } from "@/lib/types/messages";
import { shrink } from "./shrink";

const HELP = new Map((helpJson as HelpEntry[]).map((h) => [h.id, h]));
const MAX_CHARS = 6000;

type Verdict = "scam" | "careful" | "ok";

interface Result {
  verdict: Verdict;
  redFlags: string[];
  summary: string;
  helpIds: string[];
  lesson: { id: string; rule: string } | null;
}

type State =
  | { kind: "idle" }
  | { kind: "working"; text: string }
  | { kind: "result"; result: Result }
  | { kind: "notMessage"; summary: string }
  | { kind: "limit" }
  | { kind: "error"; message: string; canRetry: boolean };

// Colour is never the only signal: each verdict also has its own words and its own shape.
const VERDICTS: Record<Verdict, { title: string; box: string; icon: React.ReactNode }> = {
  scam: {
    title: "Looks like a scam",
    box: "border-[#b3261e] bg-[#fdecea] text-[#6e1510]",
    icon: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#b3261e" />
        <path d="M15 15 33 33M33 15 15 33" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      </svg>
    ),
  },
  careful: {
    title: "Be careful",
    box: "border-[#8a5a00] bg-[#fff4d6] text-[#4d3200]",
    icon: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0" aria-hidden="true">
        <path d="M24 3 46 43H2Z" fill="#c77d00" stroke="#4d3200" strokeWidth="2" strokeLinejoin="round" />
        <path d="M24 17v13" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
        <circle cx="24" cy="37" r="3" fill="#fff" />
      </svg>
    ),
  },
  ok: {
    title: "Looks OK, but check",
    box: "border-[#2f6b3a] bg-[#e6f3e8] text-[#1a4424]",
    icon: (
      <svg viewBox="0 0 48 48" className="h-14 w-14 shrink-0" aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#2f6b3a" />
        <path d="M13 25 21 33 35 16" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </svg>
    ),
  },
};

const buttonClass = "inline-flex items-center justify-center rounded-xl px-6 py-3 text-xl font-bold";

function spokenText(r: Result): string {
  const parts = [VERDICTS[r.verdict].title + ".", r.summary];
  if (r.redFlags.length) parts.push("What we noticed. " + r.redFlags.join(". ") + ".");
  for (const id of r.helpIds) {
    const h = HELP.get(id);
    if (h) parts.push(h.title + ". " + h.howTo.join(" "));
  }
  if (r.verdict === "ok") parts.push("We cannot be sure. If anything feels wrong, check with the sender on a number you know.");
  return parts.join(" ");
}

export default function CheckMessage() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [text, setText] = useState("");
  const pickRef = useRef<HTMLInputElement>(null);
  const last = useRef<{ body: Blob | string; type: string } | null>(null);

  async function send(body: Blob | string, type: string) {
    last.current = { body, type };
    setState({ kind: "working", text: "Reading your message. This takes a few seconds." });
    try {
      const res = await fetch("/api/check-message", {
        method: "POST",
        headers: { "content-type": type },
        body: typeof body === "string" ? JSON.stringify({ text: body }) : body,
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429 || data.error === "limit") {
        setState({ kind: "limit" });
      } else if (!res.ok) {
        setState({ kind: "error", message: data.message ?? "The message check is not working right now.", canRetry: res.status >= 500 });
      } else if (data.kind === "notMessage") {
        setState({ kind: "notMessage", summary: String(data.summary ?? "") });
      } else if (data.kind === "result" && data.verdict in VERDICTS) {
        setState({ kind: "result", result: data as Result });
      } else {
        setState({ kind: "error", message: "Sorry, I could not read that.", canRetry: true });
      }
    } catch {
      setState({ kind: "error", message: "We could not reach the message check. Please check your internet.", canRetry: true });
    }
  }

  async function onPick(file: File | undefined) {
    if (!file) return;
    setState({ kind: "working", text: "Getting your photo ready." });
    try {
      const photo = await shrink(file);
      await send(photo, "image/jpeg");
    } catch {
      last.current = null;
      setState({ kind: "error", message: "We could not read that photo. Please try a different one.", canRetry: false });
    }
  }

  function reset() {
    last.current = null;
    setText("");
    setState({ kind: "idle" });
  }

  function retry() {
    if (last.current) void send(last.current.body, last.current.type);
    else setState({ kind: "idle" });
  }

  const busy = state.kind === "working";
  const canSend = text.trim().length > 0 && !busy;

  return (
    <div className="mx-auto max-w-2xl">
      <header className="overflow-hidden rounded-2xl border-2 border-border bg-surface">
        <Photo id="scenes/room" shape="banner" className="[&_img]:w-full [&_img]:object-cover" />
        <div className="p-5">
          <h1 className="text-4xl font-bold">Check my message</h1>
          <p className="mt-3 text-xl">
            Got a text, email or letter you are not sure about? Show it to us and we will say what we think, and what to do next.
          </p>
        </div>
      </header>

      <p role="note" className="mt-6 rounded-xl border-2 border-accent bg-surface p-4 text-lg font-semibold">
        <span aria-hidden="true">✋ </span>Leave out or cover your name, address and account numbers before you send.
      </p>

      <section aria-label="Your message" className="mt-6 rounded-2xl border-2 border-border bg-surface p-5">
        <label htmlFor="msg" className="text-xl font-bold">
          Paste the message here
        </label>
        <textarea
          id="msg"
          value={text}
          maxLength={MAX_CHARS}
          disabled={busy}
          onChange={(e) => setText(e.target.value)}
          rows={7}
          autoComplete="off"
          spellCheck={false}
          className="mt-2 w-full rounded-xl border-2 border-border bg-background p-3 text-lg"
        />
        <button
          type="button"
          disabled={!canSend}
          onClick={() => void send(text.trim(), "application/json")}
          className={`${buttonClass} mt-3 w-full bg-accent text-accent-text disabled:opacity-60`}
        >
          Check this message
        </button>

        <p className="mt-5 text-lg font-semibold">Or use a photo of a letter, text or email</p>
        <input
          ref={pickRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void onPick(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => pickRef.current?.click()}
          className={`${buttonClass} mt-2 w-full border-2 border-accent bg-background text-accent disabled:opacity-60`}
        >
          Take or choose a photo
        </button>
        <p className="mt-4 text-base text-muted">
          Your message and photo are not kept. We never open links or ring numbers in a message.
        </p>
      </section>

      <div className="mt-6" aria-live="polite">
        {state.kind === "working" && (
          <p role="status" className="rounded-xl border-2 border-border bg-surface p-4 text-xl">
            {state.text}
          </p>
        )}
        {state.kind === "limit" && (
          <div className="rounded-xl border-2 border-accent bg-surface p-5">
            <p className="text-xl font-semibold">That is all the message checks for today.</p>
            <p className="mt-2">Please come back tomorrow. If you are worried now, ring the Age UK Advice Line on <a className="inline-flex min-h-11 items-center font-semibold underline" href="tel:08006781602">0800 678 1602</a>.</p>
          </div>
        )}
        {state.kind === "notMessage" && (
          <div className="rounded-xl border-2 border-border bg-surface p-5">
            <p className="text-xl font-semibold">That does not look like a message.</p>
            {state.summary && <p className="mt-2">{state.summary}</p>}
            <p className="mt-2">Please paste the words of a text, email or letter, or take a clear photo of it.</p>
            <button type="button" onClick={reset} className={`${buttonClass} mt-4 bg-accent text-accent-text`}>
              Start again
            </button>
          </div>
        )}
      </div>
      {state.kind === "error" && (
        <div className="mt-6">
          <ErrorMessage message={state.message} onRetry={state.canRetry ? retry : reset} />
        </div>
      )}

      {state.kind === "result" && <ResultCard r={state.result} onAgain={reset} />}

      <p className="mt-8 text-base text-muted">
        This is a helper, not an official ruling, and it can get things wrong. If you are not sure, do not act on the
        message. The words or photo go to an AI service in the USA to be read, and are not kept. See our{" "}
        <Link className="inline-flex min-h-11 items-center underline" href="/privacy">
          privacy page
        </Link>
        .
      </p>
    </div>
  );
}

function ResultCard({ r, onAgain }: { r: Result; onAgain: () => void }) {
  const v = VERDICTS[r.verdict];
  const help = r.helpIds.map((id) => HELP.get(id)).filter((h): h is HelpEntry => Boolean(h));
  const ref = useRef<HTMLElement>(null);
  // The form is disabled while we read the message, which drops keyboard focus. Put it on the answer.
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <section ref={ref} tabIndex={-1} aria-label="Our answer" className="mt-6 space-y-6 focus:outline-4 focus:outline-offset-4 focus:outline-accent">
      <div className={`rounded-2xl border-4 p-5 ${v.box}`}>
        <div className="flex items-center gap-4">
          {v.icon}
          <h2 className="text-3xl font-extrabold leading-tight">{v.title}</h2>
        </div>
        <p className="mt-4 text-xl">{r.summary}</p>
        {r.verdict === "ok" && (
          <p className="mt-3 text-lg font-semibold">
            We cannot be sure. If anything feels odd, check with the sender on a number you already know.
          </p>
        )}
        <div className="mt-4">
          <ReadAloud text={spokenText(r)} />
        </div>
      </div>

      {r.redFlags.length > 0 && (
        <div className="rounded-2xl border-2 border-border bg-surface p-5">
          <h3 className="text-2xl font-bold">What we noticed</h3>
          <ul className="mt-3 list-disc space-y-1 pl-6 text-lg">
            {r.redFlags.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
        </div>
      )}

      {help.length > 0 && (
        <div className="rounded-2xl border-2 border-border bg-surface p-5">
          <h3 className="text-2xl font-bold">What to do now</h3>
          <div className="mt-3 space-y-5">
            {help.map((h) => (
              <div key={h.id}>
                <p className="text-lg font-semibold">{h.title}</p>
                <ul className="mt-1 list-disc space-y-1 pl-6 text-lg">
                  {h.howTo.map((step) => (
                    <li key={step}>{withPhoneLinks(step)}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {r.lesson && (
        <div className="rounded-2xl border-2 border-border bg-surface p-5">
          <h3 className="text-2xl font-bold">A lesson that fits</h3>
          <p className="mt-2 text-lg">
            Messages like this one come up in our pie shop game. One thing to remember: <strong>{r.lesson.rule}</strong>
          </p>
          <p className="mt-4">
            <Link href="/shop" className={`${buttonClass} bg-accent text-accent-text`}>
              Play the matching lesson
            </Link>
          </p>
        </div>
      )}

      <p>
        <button type="button" onClick={onAgain} className={`${buttonClass} border-2 border-accent bg-background text-accent`}>
          Check another message
        </button>
      </p>
    </section>
  );
}
