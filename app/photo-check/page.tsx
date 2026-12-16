"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import FocusLink from "@/components/FocusLink";
import ErrorMessage from "@/components/ErrorMessage";
import Photo from "@/components/Photo";
import PhotoHelp from "@/components/photo/PhotoHelp";
import ReadAloud from "@/components/ReadAloud";
import FoodCardView from "@/components/cards/FoodCardView";
import { CARDS, addCard, getCard } from "@/lib/foods";
import type { FoodId } from "@/lib/types/cards";

// Shrinks any photo to a 1024 px wide JPEG in the browser (about 200 KB).
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.8),
  );
}

type State =
  | { kind: "idle" }
  | { kind: "working"; text: string }
  | { kind: "confirm"; id: FoodId; previewUrl: string | null }
  | { kind: "found"; id: FoodId }
  | { kind: "none" }
  | { kind: "limit" }
  | { kind: "error"; message: string; canRetry: boolean };

// What we ask when we are not sure ("Is this ...?").
const ASK: Record<FoodId, string> = {
  "pork-pie": "a pork pie",
  "blue-stilton": "Blue Stilton cheese",
  "melton-hunt-cake": "a rich fruit cake (Melton Hunt Cake)",
  "red-leicester": "Red Leicester cheese",
};

const buttonClass =
  "inline-flex items-center justify-center rounded-xl px-6 py-3 text-xl font-bold";

export default function PhotoCheck() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const pickRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const lastPhoto = useRef<Blob | null>(null);

  async function send(photo: Blob) {
    setState({ kind: "working", text: "Looking at your photo. This takes a few seconds." });
    try {
      const res = await fetch("/api/photo-check", { method: "POST", body: photo });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429 || data.error === "limit") {
        setState({ kind: "limit" });
      } else if (!res.ok) {
        setState({ kind: "error", message: data.message ?? "The photo check is not working right now.", canRetry: true });
      } else if (data.food && getCard(data.food)) {
        addCard(data.food as FoodId);
        setState({ kind: "found", id: data.food as FoodId });
      } else if (data.candidate && getCard(data.candidate)) {
        // Not sure enough to award it. Ask the player, and show their own photo (it stays in this browser).
        setState({ kind: "confirm", id: data.candidate as FoodId, previewUrl: URL.createObjectURL(photo) });
      } else {
        setState({ kind: "none" });
      }
    } catch {
      setState({ kind: "error", message: "We could not reach the photo check. Please check your internet.", canRetry: true });
    }
  }

  async function onPick(file: File | undefined) {
    if (!file) return;
    setState({ kind: "working", text: "Getting your photo ready." });
    try {
      lastPhoto.current = await shrink(file);
    } catch {
      lastPhoto.current = null;
      setState({
        kind: "error",
        message: "We could not read that photo. Please try a different one.",
        canRetry: false,
      });
      return;
    }
    await send(lastPhoto.current);
  }

  function reset() {
    lastPhoto.current = null;
    setState({ kind: "idle" });
  }

  function confirmYes(id: FoodId) {
    addCard(id);
    setState({ kind: "found", id });
  }

  function confirmNo() {
    lastPhoto.current = null;
    setState({ kind: "idle" });
  }

  function retry() {
    if (lastPhoto.current) void send(lastPhoto.current);
    else reset();
  }

  const busy = state.kind === "working";
  const previewUrl = state.kind === "confirm" ? state.previewUrl : null;
  // Let go of the photo preview when it is no longer shown.
  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);
  const confirmRef = useRef<HTMLElement>(null);
  const asking = state.kind === "confirm";
  useEffect(() => {
    if (asking) confirmRef.current?.focus();
  }, [asking]);
  const found = state.kind === "found" ? getCard(state.id) : undefined;
  const foundRef = useRef<HTMLElement>(null);
  // The buttons are disabled while we look, which drops keyboard focus. Put it on the new card.
  useEffect(() => {
    if (found) foundRef.current?.focus();
  }, [found]);

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-bold">Photo Check</h1>
      <p className="mt-3 text-xl">
        Snap a local food and we will say what it is, and give you its collector card. This page is made to help you
        take and send a photo with your phone camera, even if phones feel hard.
      </p>
      <div className="mt-3">
        <ReadAloud text="Photo Check. Snap a local food and we will say what it is, and give you its collector card." />
      </div>

      <section aria-labelledby="foods-we-know" className="mt-6">
        <h2 id="foods-we-know" className="text-xl font-bold">
          The four foods we know
        </h2>
        <ul className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
          {CARDS.map((c) => (
            <li key={c.id} className="min-w-0 rounded-xl border-2 border-border bg-surface p-1 text-center sm:p-2">
              <div className="mx-auto max-w-[8rem] [&_figcaption]:hidden [&_img]:aspect-square">
                <Photo id={`foods/${c.id}`} shape="card" />
              </div>
              <p className="mt-1 text-sm font-semibold leading-snug [overflow-wrap:anywhere] sm:text-base">{c.name}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="take-photo" aria-label="Take or choose a photo" className="mt-8 rounded-2xl border-2 border-border bg-surface p-5">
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
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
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
          className={`${buttonClass} w-full bg-accent text-accent-text disabled:opacity-60`}
        >
          Take or choose a photo
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => cameraRef.current?.click()}
          className={`${buttonClass} mt-3 w-full border-2 border-accent bg-background text-accent disabled:opacity-60`}
        >
          Use my phone camera
        </button>
        <p className="mt-4 text-base text-muted">Your photo is not kept.</p>
        <p className="mt-1">
          <FocusLink targetId="how-to-photo" className="text-lg">
            Need help taking a photo? See the steps for iPhone and Android
          </FocusLink>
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
            <p className="text-xl font-semibold">That is all the photo checks for today.</p>
            <p className="mt-2">Please come back tomorrow. You can still look at your cards.</p>
            <p className="mt-4">
              <Link href="/cards" className={`${buttonClass} bg-accent text-accent-text`}>
                See my cards
              </Link>
            </p>
          </div>
        )}
        {state.kind === "confirm" && (
          <section
            ref={confirmRef}
            tabIndex={-1}
            aria-label="Is this the right food?"
            className="rounded-xl border-2 border-accent bg-surface p-5 focus:outline-4 focus:outline-offset-4 focus:outline-accent"
          >
            {state.previewUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={state.previewUrl}
                alt="The photo you chose"
                className="mx-auto mb-4 max-h-64 w-auto max-w-full rounded-xl border-2 border-border"
              />
            )}
            <h2 className="text-2xl font-bold">Is this {ASK[state.id]}?</h2>
            <p className="mt-2">We think it might be, but we are not sure. You tell us.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => confirmYes(state.id)}
                className={`${buttonClass} w-full bg-accent text-accent-text sm:flex-1`}
              >
                Yes, that is it
              </button>
              <button
                type="button"
                onClick={confirmNo}
                className={`${buttonClass} w-full border-2 border-accent bg-background text-accent sm:flex-1`}
              >
                No, try again
              </button>
            </div>
          </section>
        )}
        {state.kind === "none" && (
          <div className="rounded-xl border-2 border-border bg-surface p-5">
            <p className="text-xl font-semibold">We could not match that photo.</p>
            <p className="mt-2">
              That is fine. Try again with the food in the middle, in good light. We only know these four:
            </p>
            <ul className="mt-2 list-disc pl-6">
              {CARDS.map((c) => (
                <li key={c.id}>{c.name}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
      {state.kind === "error" && (
        <div className="mt-6">
          <ErrorMessage message={state.message} onRetry={state.canRetry ? retry : reset} />
        </div>
      )}

      {found && (
        <section ref={foundRef} tabIndex={-1} aria-label="Your new card" className="mt-8 focus:outline-4 focus:outline-offset-4 focus:outline-accent">
          <h2 className="text-2xl font-bold">You found a card!</h2>
          <p className="mb-4 mt-1">It is now in your collection.</p>
          <FoodCardView card={found} />
          <p className="mt-6 text-center">
            <Link href="/cards" className={`${buttonClass} bg-accent text-accent-text`}>
              See all my cards
            </Link>
          </p>
        </section>
      )}

      <PhotoHelp />

      <p className="mt-8 text-base text-muted">
        This is a fun check, not an official ruling. The photo goes to an AI service in the USA to be looked at, and is
        not kept. See our <Link className="inline-flex min-h-11 items-center underline" href="/privacy">privacy page</Link>.
      </p>
    </div>
  );
}
