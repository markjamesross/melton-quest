"use client";

import { useEffect, useRef, useState } from "react";

// T8.0 spike page: a bare live practice call. T8.4 builds the real call page.
// Mic audio goes to the caller as 16 kHz mono 16-bit PCM; the caller's voice comes back as
// 24 kHz PCM. Nothing is recorded or stored (R32). The call ends at 3 minutes (R30), with no
// countdown on screen (R7g).

const MAX_CALL_MS = 3 * 60 * 1000;
const IN_RATE = 16000;

// Resamples the mic to 16 kHz and posts ~64 ms Int16 frames to the page.
const WORKLET = `
class Mic extends AudioWorkletProcessor {
  constructor() { super(); this.buf = []; this.pos = 0; this.step = sampleRate / ${IN_RATE}; }
  process(inputs) {
    const ch = inputs[0][0];
    if (!ch) return true;
    while (this.pos < ch.length) { this.buf.push(ch[Math.floor(this.pos)]); this.pos += this.step; }
    this.pos -= ch.length;
    if (this.buf.length >= 1024) {
      const out = new Int16Array(this.buf.length);
      for (let i = 0; i < this.buf.length; i++) { const s = Math.max(-1, Math.min(1, this.buf[i])); out[i] = s < 0 ? s * 0x8000 : s * 0x7fff; }
      this.port.postMessage(out.buffer, [out.buffer]);
      this.buf = [];
    }
    return true;
  }
}
registerProcessor("mic", Mic);
`;

type Line = { role: "caller" | "you"; text: string };
type State = "idle" | "connecting" | "live" | "ended" | "error";

function toBase64(buf: ArrayBuffer) {
  const bytes = new Uint8Array(buf);
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export default function CallTest() {
  const [state, setState] = useState<State>("idle");
  const [lines, setLines] = useState<Line[]>([]);
  const [live, setLive] = useState("");
  const [message, setMessage] = useState("");
  const ws = useRef<WebSocket | null>(null);
  const ctx = useRef<AudioContext | null>(null);
  const mic = useRef<MediaStream | null>(null);
  const playAt = useRef(0);
  const sources = useRef<AudioBufferSourceNode[]>([]);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function stopPlayback() {
    sources.current.forEach((s) => {
      try {
        s.stop();
      } catch {}
    });
    sources.current = [];
    playAt.current = 0;
  }

  function cleanup(next: State, note = "") {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    ws.current?.close();
    ws.current = null;
    mic.current?.getTracks().forEach((t) => t.stop());
    mic.current = null;
    stopPlayback();
    ctx.current?.close();
    ctx.current = null;
    setLive("");
    setState(next);
    setMessage(note);
  }

  useEffect(() => () => cleanup("ended"), []); // eslint-disable-line react-hooks/exhaustive-deps

  function play(b64: string, rate: number) {
    const ac = ctx.current;
    if (!ac) return;
    const bin = atob(b64);
    const pcm = new Int16Array(bin.length / 2);
    for (let i = 0; i < pcm.length; i++) pcm[i] = (bin.charCodeAt(2 * i + 1) << 8) | bin.charCodeAt(2 * i);
    const buf = ac.createBuffer(1, pcm.length, rate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < pcm.length; i++) ch[i] = pcm[i] / 0x8000;
    const src = ac.createBufferSource();
    src.buffer = buf;
    src.connect(ac.destination);
    const at = Math.max(ac.currentTime + 0.05, playAt.current);
    src.start(at);
    playAt.current = at + buf.duration;
    sources.current.push(src);
    src.onended = () => (sources.current = sources.current.filter((s) => s !== src));
  }

  async function start() {
    setLines([]);
    setMessage("");
    setState("connecting");
    try {
      // Microphone permission is asked only now, when the player presses Start (R27).
      mic.current = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 },
      });
    } catch {
      cleanup("error", "We could not use your microphone. Please check it is allowed, then try again.");
      return;
    }
    const res = await fetch("/api/call/start", { method: "POST" }).catch(() => null);
    const body = res ? await res.json().catch(() => null) : null;
    if (!res?.ok || !body?.url) {
      cleanup("error", body?.message ?? "Sorry, the practice call is not working just now.");
      return;
    }
    const ac = new AudioContext();
    ctx.current = ac;
    await ac.audioWorklet.addModule(URL.createObjectURL(new Blob([WORKLET], { type: "text/javascript" })));
    const node = new AudioWorkletNode(ac, "mic");
    ac.createMediaStreamSource(mic.current).connect(node);

    const socket = new WebSocket(body.url);
    ws.current = socket;
    socket.onopen = () => {
      setState("live");
      timer.current = setTimeout(() => cleanup("ended", "The practice call has ended."), MAX_CALL_MS);
      node.port.onmessage = (e: MessageEvent<ArrayBuffer>) => {
        if (socket.readyState === WebSocket.OPEN) socket.send(JSON.stringify({ type: "audio", audio: toBase64(e.data) }));
      };
    };
    socket.onmessage = (e) => {
      const ev = JSON.parse(e.data);
      switch (ev.type) {
        case "bidi_audio_delta":
          play(ev.audio, ev.sample_rate ?? 24000);
          break;
        case "bidi_barge_in":
          stopPlayback();
          break;
        case "bidi_transcript_delta":
          if (ev.role === "assistant") setLive((t) => t + ev.delta);
          break;
        case "bidi_transcript_block":
          setLines((l) => [...l, { role: ev.role === "assistant" ? "caller" : "you", text: ev.transcript }]);
          if (ev.role === "assistant") setLive("");
          break;
        case "call_end":
          cleanup("ended", "The practice call has ended.");
          break;
      }
    };
    socket.onerror = () => cleanup("error", "The call was cut off. Please try again.");
    socket.onclose = () => {
      if (ws.current === socket) cleanup("ended", "The practice call has ended.");
    };
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6 p-6">
      <h1 className="text-3xl font-bold">Practice call (test page)</h1>
      <p className="text-lg">
        This is practice. The caller is a computer. Never say real card numbers, PINs, passwords or codes.
      </p>

      {state === "live" || state === "connecting" ? (
        <button
          onClick={() => cleanup("ended", "You hung up. Well done.")}
          className="w-full rounded-2xl bg-red-700 px-6 py-6 text-2xl font-bold text-white"
        >
          Hang up
        </button>
      ) : (
        <button onClick={start} className="w-full rounded-2xl bg-green-800 px-6 py-6 text-2xl font-bold text-white">
          Start the call
        </button>
      )}

      {state === "connecting" && <p className="text-lg">Calling…</p>}
      {message && (
        <p role="status" className="text-lg">
          {message}
        </p>
      )}

      <section aria-label="Captions" aria-live="polite" className="space-y-3 text-xl">
        {lines.map((l, i) => (
          <p key={i}>
            <strong>{l.role === "caller" ? "Caller: " : "You: "}</strong>
            {l.text}
          </p>
        ))}
        {live && (
          <p className="text-muted">
            <strong>Caller: </strong>
            {live}
          </p>
        )}
      </section>
    </main>
  );
}
