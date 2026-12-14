"use client";

import { useState, useSyncExternalStore } from "react";

const noopSubscribe = () => () => {};

export default function ReadAloud({ text }: { text: string }) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined",
    () => false,
  );
  const [speaking, setSpeaking] = useState(false);

  if (!supported) return null;

  function start() {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "en-GB";
    const voice = synth.getVoices().find((v) => v.lang.replace("_", "-").toLowerCase() === "en-gb");
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    synth.speak(u);
  }

  function stop() {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  }

  return (
    <button
      type="button"
      onClick={speaking ? stop : start}
      className="rounded-lg border-2 border-accent bg-surface px-4 py-1 font-semibold text-accent"
    >
      {speaking ? "Stop reading" : "Read this aloud"}
    </button>
  );
}
