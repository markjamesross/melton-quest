"use client";
import { useState } from "react";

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

export default function PhotoCheck() {
  const [status, setStatus] = useState("Pick or take a photo of a pork pie, Stilton, Melton Hunt Cake or Red Leicester.");
  const [info, setInfo] = useState("");

  async function onPick(file: File | undefined) {
    if (!file) return;
    setInfo(`Original: ${file.type || "unknown type"}, ${(file.size / 1024 / 1024).toFixed(1)} MB`);
    setStatus("Looking at your photo...");
    try {
      const small = await shrink(file);
      setInfo((i) => `${i}. Sent: ${(small.size / 1024).toFixed(0)} KB`);
      const res = await fetch("/api/photo-check", { method: "POST", body: small });
      const data = await res.json();
      setStatus(res.ok ? `I see: ${data.seen}. I think this is: ${data.food} (confidence ${data.confidence}). [raw: ${data.raw}]` : data.message);
    } catch {
      setStatus("Sorry, I could not read that photo. Please try another one.");
    }
  }

  return (
    <main className="mx-auto max-w-2xl p-8 text-lg leading-relaxed">
      <h1 className="text-3xl font-bold">Photo Check (test page)</h1>
      <p className="mt-2 text-sm">Spike page for task T0.4 and T0.6. The real page comes in phase 3.</p>
      <input
        className="mt-6 block"
        type="file"
        accept="image/*"
        onChange={(e) => onPick(e.target.files?.[0])}
      />
      <p className="mt-6" role="status">{status}</p>
      <p className="mt-2 text-sm">{info}</p>
    </main>
  );
}
