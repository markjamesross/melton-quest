"use client";

import { useEffect, useRef, useState } from "react";
import Photo from "@/components/Photo";
import ReadAloud from "@/components/ReadAloud";
import Debrief, { type DebriefData } from "./Debrief";
import Handset from "./Handset";
import { queueAudio, toBase64, WORKLET } from "./audio";

// Scam Call Practice page (R26 to R35). The transcript lives only in this component while the
// call runs (R32). The call ends when the player hangs up or after 3 minutes (R30), with no
// countdown on screen (R7g). The microphone is asked for only when the player presses "Start the call" (R27).

export interface CallInfo {
  id: string;
  title: string;
  level: 1 | 2 | 3;
  callerName: string;
  organisation: string;
}

const MAX_CALL_MS = 3 * 60 * 1000;
const LEVELS = { 1: "Easier", 2: "Medium", 3: "Harder" } as const;
const EXPECT: Record<string, string> = {
  "bank-safe-account": "A calm caller says they are from your bank and your money is at risk. They want you to move it somewhere 'safe'.",
  "grandchild-trouble": "A voice says it is your grandchild, in trouble, and asks you to keep it secret and send money fast.",
  "computer-fix": "A friendly caller says your computer has a fault and wants to 'fix' it from far away.",
  "tax-refund": "A cheerful caller says you are owed a tax refund and asks for your bank details to pay it in.",
  "police-courier": "A serious caller says they are police and need your help with an investigation. They want your bank card.",
  "pension-investment": "A smooth caller offers a special deal for your pension that sounds too good to be true.",
};

type Line = { role: "caller" | "you"; text: string };
type Mode = "voice" | "text";
type Phase =
  | { kind: "pick" }
  | { kind: "ready"; call: CallInfo }
  | { kind: "connecting"; call: CallInfo; mode: Mode }
  | { kind: "live"; call: CallInfo; mode: Mode }
  | { kind: "debrief-wait"; call: CallInfo }
  | { kind: "debrief"; call: CallInfo; data: DebriefData };

const buttonClass = "inline-flex items-center justify-center rounded-xl px-6 py-3 text-xl font-bold";

export default function CallPage({ calls }: { calls: CallInfo[] }) {
  const [phase, setPhase] = useState<Phase>({ kind: "pick" });
  const [lines, setLines] = useState<Line[]>([]);
  const [live, setLive] = useState("");
  const [error, setError] = useState("");
  const [limit, setLimit] = useState("");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [canTalk, setCanTalk] = useState(false);
  const [textEnded, setTextEnded] = useState(false);

  const transcript = useRef<Line[]>([]);
  const ws = useRef<WebSocket | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const mic = useRef<MediaStream | null>(null);
  const playAt = useRef(0);
  const sources = useRef<AudioBufferSourceNode[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callRef = useRef<CallInfo | null>(null);
  const finishing = useRef(false);
  const movedOnce = useRef(false);
  const wrap = useRef<HTMLDivElement>(null);
  const captionsEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Checked after the first paint so the server and browser agree on the first render.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCanTalk(!!navigator.mediaDevices?.getUserMedia && typeof AudioWorkletNode !== "undefined");
  }, []);

  useEffect(() => {
    captionsEnd.current?.scrollIntoView?.({ block: "nearest" });
  }, [lines, live]);

  function stopAudio() {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    const socket = ws.current;
    ws.current = null;
    if (socket) {
      socket.onclose = null;
      socket.onerror = null;
      socket.close();
    }
    mic.current?.getTracks().forEach((t) => t.stop());
    mic.current = null;
    sources.current.forEach((s) => {
      try {
        s.stop();
      } catch {}
    });
    sources.current = [];
    playAt.current = 0;
    void ctx.current?.close().catch(() => {});
    ctx.current = null;
    setLive("");
  }

  useEffect(
    () => () => {
      stopAudio();
      window.speechSynthesis?.cancel?.();
    },
    [],
  );

  function push(role: Line["role"], text: string) {
    const t = text.trim();
    if (!t) return;
    transcript.current = [...transcript.current, { role, text: t }];
    setLines(transcript.current);
  }

  /** The call is over: stop everything and ask for the debrief. Called once per call. */
  async function finish() {
    const call = callRef.current;
    if (!call || finishing.current) return;
    finishing.current = true;
    stopAudio();
    setPhase({ kind: "debrief-wait", call });
    const turns = transcript.current.slice(-26);
    try {
      const res = await fetch("/api/call/debrief", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ callId: call.id, turns }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data?.rule) {
        setPhase({ kind: "debrief", call, data: data as DebriefData });
        return;
      }
    } catch {}
    setPhase({
      kind: "debrief",
      call,
      data: {
        tacticsUsed: ["The caller used pressure to rush you."],
        wentWell: ["You took part in a call that was built to rush you. Well done for trying it."],
        rule: "If a call worries you, hang up and ring the organisation back on a number you trust.",
        lessonIds: [],
        helpIds: ["help-take-five", "help-report-fraud"],
      },
    });
  }

  function abort(message: string) {
    stopAudio();
    setError(message);
    setPhase({ kind: "pick" });
  }

  async function begin(call: CallInfo, mode: Mode): Promise<{ url?: string } | null> {
    setError("");
    setLimit("");
    setLines([]);
    setLive("");
    transcript.current = [];
    finishing.current = false;
    setTextEnded(false);
    callRef.current = call;
    setPhase({ kind: "connecting", call, mode });
    const res = await fetch("/api/call/start", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ callId: call.id, mode }),
    }).catch(() => null);
    const body = res ? await res.json().catch(() => null) : null;
    if (res?.status === 429) {
      setLimit(body?.message ?? "Please come back tomorrow for more practice calls.");
      setPhase({ kind: "ready", call });
      return null;
    }
    if (!res?.ok) {
      setError(body?.message ?? "Sorry, the practice call is not working just now. Please try again later.");
      setPhase({ kind: "ready", call });
      return null;
    }
    return body;
  }

  async function startTextCall(call: CallInfo) {
    if (!(await begin(call, "text"))) return;
    setPhase({ kind: "live", call, mode: "text" });
    setBusy(true);
    try {
      const opening = await askText(call, []);
      push("caller", opening.reply);
    } catch {
      abort("Sorry, the caller did not answer. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function askText(call: CallInfo, turns: Line[]): Promise<{ reply: string; ended: boolean }> {
    const res = await fetch("/api/call/text", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ callId: call.id, turns }),
    });
    const body = await res.json().catch(() => null);
    if (res.status === 429) throw new Error(body?.message ?? "limit");
    if (!res.ok || typeof body?.reply !== "string") throw new Error("text");
    return body;
  }

  async function send(call: CallInfo) {
    const text = typed.trim();
    if (!text || busy) return;
    setTyped("");
    push("you", text);
    setBusy(true);
    try {
      const r = await askText(call, transcript.current);
      push("caller", r.reply);
      if (r.ended) setTextEnded(true);
    } catch (e) {
      push("caller", e instanceof Error && e.message.length > 12 ? e.message : "Sorry, the line went quiet. Please try again, or hang up.");
    } finally {
      setBusy(false);
    }
  }

  async function startVoiceCall(call: CallInfo) {
    // Microphone permission is asked only now, when the player presses Start (R27).
    setError("");
    setLimit("");
    try {
      mic.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch {
      setError("We could not use your microphone. Please check it is allowed, or practise by typing instead.");
      return;
    }
    const body = await begin(call, "voice");
    if (!body?.url) {
      mic.current?.getTracks().forEach((t) => t.stop());
      mic.current = null;
      return;
    }
    try {
      const ac = new AudioContext();
      ctx.current = ac;
      await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" })));
      const node = new AudioWorkletNode(ac, "mic");
      ac.createMediaStreamSource(mic.current!).connect(node);

      const socket = new WebSocket(body.url);
      ws.current = socket;
      socket.onopen = () => {
        socket.send(JSON.stringify({ type: "start", callId: call.id }));
        setPhase({ kind: "live", call, mode: "voice" });
        timer.current = setTimeout(() => void finish(), MAX_CALL_MS);
        node.port.onmessage = (e: MessageEvent<ArrayBuffer>) => {
          if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "audio", audio: toBase64(e.data) }));
        };
      };
      socket.onmessage = (e) => {
        let ev: Record<string, unknown>;
        try {
          ev = JSON.parse(e.data);
        } catch {
          return;
        }
        switch (ev.type) {
          case "bidi_audio_delta":
            if (ctx.current) playAt.current = queueAudio(ctx.current, String(ev.audio), Number(ev.sample_rate) || 24000, playAt.current, sources.current);
            break;
          case "bidi_barge_in":
            sources.current.forEach((s) => {
              try {
                s.stop();
              } catch {}
            });
            sources.current = [];
            playAt.current = 0;
            break;
          case "bidi_transcript_delta":
            if (ev.role === "assistant") setLive((t) => t + String(ev.delta ?? ""));
            break;
          case "bidi_transcript_block":
            push(ev.role === "assistant" ? "caller" : "you", String(ev.transcript ?? ""));
            if (ev.role === "assistant") setLive("");
            break;
          case "call_end":
            void finish();
            break;
        }
      };
      socket.onerror = () => {
        if (!finishing.current) abort("The call was cut off. Please try again, or practise by typing.");
      };
      socket.onclose = () => {
        if (!finishing.current && ws.current === socket) void finish();
      };
    } catch {
      abort("We could not start the call on this device. Please practise by typing instead.");
    }
  }

  // When the screen changes, the button that was pressed is gone and keyboard focus would fall to the top of the page.
  // Move it to the new screen's heading instead. Not on the first render.
  useEffect(() => {
    if (!movedOnce.current) {
      movedOnce.current = true;
      return;
    }
    const h = wrap.current?.querySelector<HTMLElement>("section h2, section h1, section[aria-label=\"Your call\"]");
    if (h) {
      h.tabIndex = -1;
      h.classList.add("focus:outline-4", "focus:outline-offset-2", "focus:outline-accent");
      h.focus();
    }
  }, [phase.kind]);

  function reset() {
    transcript.current = [];
    setLines([]);
    setError("");
    setLimit("");
    setPhase({ kind: "pick" });
  }

  return (
    <div ref={wrap} className="mx-auto max-w-2xl space-y-6">
      <header className="overflow-hidden rounded-2xl border-2 border-border bg-surface">
        <Photo id="scenes/room" shape="banner" className="[&_img]:w-full [&_img]:object-cover" />
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-start sm:gap-4">
          <Handset className="h-20 w-20 shrink-0" ringing />
          <div>
            <h1 className="text-3xl font-bold sm:text-4xl">Practice scam call</h1>
            <p className="mt-2 text-xl">
              Answer a pretend scam call and find out how it feels. Nobody is hurt and nothing is kept.
            </p>
            <div className="mt-3">
              <ReadAloud text="Practice scam call. Answer a pretend scam call and find out how it feels. Nobody is hurt and nothing is kept." />
            </div>
          </div>
        </div>
      </header>

      {error && (
        <p role="alert" className="rounded-xl border-2 border-accent bg-surface p-4 text-lg">
          {error}
        </p>
      )}

      {phase.kind === "pick" && (
        <section aria-label="Choose a call" className="space-y-4">
          <h2 className="text-2xl font-bold">Choose a call to practise</h2>
          <ul className="grid gap-4">
            {calls.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => {
                    setError("");
                    setLimit("");
                    setPhase({ kind: "ready", call: c });
                  }}
                  className="w-full rounded-2xl border-2 border-border bg-surface p-5 text-left hover:border-accent"
                >
                  <span className="flex flex-wrap items-center gap-3">
                    <span className="text-2xl font-bold">{c.title}</span>
                    <span className="rounded-full border-2 border-accent px-3 text-base font-semibold text-accent">
                      {LEVELS[c.level]}
                    </span>
                  </span>
                  <span className="mt-2 block text-lg">{EXPECT[c.id] ?? "A pretend caller tries to rush you."}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {phase.kind === "ready" && (
        <section aria-label="Before you start" className="space-y-5">
          <div className="flex flex-col gap-3 rounded-2xl border-2 border-border bg-surface p-5 sm:flex-row sm:items-center sm:gap-4">
            <Handset className="h-16 w-16 shrink-0" />
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-muted">Your caller</p>
              <p className="text-2xl font-bold">{phase.call.callerName}</p>
              <p className="text-lg">{phase.call.organisation}</p>
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold">{phase.call.title}</h2>
            <p className="mt-1 text-lg">{EXPECT[phase.call.id]}</p>
          </div>
          <div role="note" className="rounded-xl border-2 border-accent bg-surface p-4 text-lg">
            <p className="font-bold">
              <span aria-hidden="true">✋ </span>Before you start
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>This is practice.</li>
              <li>The caller is a computer, not a real person.</li>
              <li>Never say real card numbers, PINs, passwords or codes.</li>
              <li>You can hang up at any time. The call stops by itself after a few minutes.</li>
            </ul>
          </div>
          {limit && (
            <p role="status" className="rounded-xl border-2 border-[#8a5a00] bg-[#fff4d6] p-4 text-lg text-[#4d3200]">
              {limit}
            </p>
          )}
          {canTalk ? (
            <>
              <button
                type="button"
                onClick={() => void startVoiceCall(phase.call)}
                className={`${buttonClass} w-full bg-[#1f6a33] py-5 text-2xl text-white`}
              >
                Start the call
              </button>
              <p className="text-base text-muted">Your browser will ask to use your microphone. Nothing is recorded.</p>
              <button
                type="button"
                onClick={() => void startTextCall(phase.call)}
                className={`${buttonClass} w-full border-2 border-accent bg-background text-accent`}
              >
                Practise by typing instead
              </button>
            </>
          ) : (
            <>
              <p className="text-lg">This device cannot use a microphone here, so you can practise by typing.</p>
              <button
                type="button"
                onClick={() => void startTextCall(phase.call)}
                className={`${buttonClass} w-full bg-[#1f6a33] py-5 text-2xl text-white`}
              >
                Start the call by typing
              </button>
            </>
          )}
          <button type="button" onClick={reset} className={`${buttonClass} w-full text-accent underline`}>
            Choose a different call
          </button>
        </section>
      )}

      {(phase.kind === "connecting" || phase.kind === "live") && (
        <section aria-label="Your call" className="space-y-4">
          <div className="flex flex-col gap-2 rounded-2xl border-2 border-border bg-surface p-4 sm:flex-row sm:items-center sm:gap-4">
            <Handset className="h-14 w-14 shrink-0" ringing={phase.kind === "connecting"} />
            <div>
              <p className="text-2xl font-bold">{phase.call.callerName}</p>
              <p className="text-lg">{phase.kind === "connecting" ? "Calling…" : phase.call.organisation}</p>
            </div>
          </div>

          <div
            aria-label="What the caller says"
            aria-live="polite"
            className="max-h-[45vh] min-h-40 space-y-3 overflow-y-auto rounded-2xl border-2 border-border bg-surface p-4 text-xl"
          >
            {lines.map((l, i) => (
              <p key={i} className={l.role === "you" ? "text-muted" : "font-semibold"}>
                <span className="font-bold">{l.role === "caller" ? "Caller: " : "You: "}</span>
                {l.text}
              </p>
            ))}
            {live && (
              <p className="font-semibold">
                <span className="font-bold">Caller: </span>
                {live}
              </p>
            )}
            {phase.kind === "live" && phase.mode === "voice" && lines.length === 0 && !live && (
              <p className="text-muted">The caller is about to speak. Just talk when you are ready.</p>
            )}
            <div ref={captionsEnd} />
          </div>

          {phase.kind === "live" && phase.mode === "text" && !textEnded && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void send(phase.call);
              }}
              className="flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="reply" className="sr-only">
                Type what you would say
              </label>
              <input
                id="reply"
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                maxLength={500}
                autoComplete="off"
                placeholder="Type what you would say"
                disabled={busy}
                className="min-h-14 flex-1 rounded-xl border-2 border-border bg-background px-4 text-xl"
              />
              <button
                type="submit"
                disabled={busy || !typed.trim()}
                className={`${buttonClass} bg-accent text-accent-text disabled:opacity-60`}
              >
                Say it
              </button>
            </form>
          )}
          {phase.kind === "live" && phase.mode === "text" && textEnded && (
            <p role="status" className="rounded-xl border-2 border-border bg-surface p-4 text-lg">
              The caller has finished. Press the red button to see how it went.
            </p>
          )}

          <button
            type="button"
            onClick={() => void finish()}
            className="w-full rounded-2xl bg-[#b3261e] px-6 py-6 text-3xl font-bold text-white"
          >
            <span aria-hidden="true">📞 </span>Hang up
          </button>
        </section>
      )}

      {phase.kind === "debrief-wait" && (
        <p role="status" className="rounded-2xl border-2 border-border bg-surface p-5 text-xl">
          You hung up. Well done. We are getting your notes ready.
        </p>
      )}

      {phase.kind === "debrief" && <Debrief d={phase.data} onAgain={reset} />}

      {phase.kind === "pick" && (
        <p className="text-base text-muted">
          Calls are practice only and are not recorded. A voice call uses your microphone. A typed call needs none. Each
          visitor can try 3 calls a day.
        </p>
      )}
    </div>
  );
}


