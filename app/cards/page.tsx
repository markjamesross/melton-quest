"use client";
import { useState } from "react";
import Link from "next/link";
import FoodCardView from "@/components/cards/FoodCardView";
import CardBack from "@/components/cards/CardBack";
import { CARDS, TRAITS, getCard, useCollection } from "@/lib/foods";
import type { FoodId } from "@/lib/types/cards";

function Compare({ ids }: { ids: FoodId[] }) {
  const [picked, setPicked] = useState<FoodId[]>([]);
  const chosen = picked.filter((p) => ids.includes(p));
  const [a, b] = chosen.map((id) => getCard(id)!);

  function toggle(id: FoodId) {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length >= 2 ? [p[1], id] : [...p, id]));
  }

  return (
    <section aria-labelledby="compare" className="mt-12">
      <h2 id="compare" className="text-3xl font-bold">
        Compare two cards
      </h2>
      {ids.length < 2 ? (
        <p className="mt-3">Find two cards with Photo Check, then you can compare them here.</p>
      ) : (
        <>
          <p className="mt-3">Pick two cards. The higher score in each row wins.</p>
          <ul className="mt-3 flex flex-wrap gap-3">
            {ids.map((id) => {
              const on = chosen.includes(id);
              return (
                <li key={id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(id)}
                    className={`rounded-xl border-2 border-accent px-4 py-2 text-lg font-semibold ${on ? "bg-accent text-accent-text" : "bg-surface text-accent"}`}
                  >
                    {on ? "✓ " : ""}
                    {getCard(id)!.name}
                  </button>
                </li>
              );
            })}
          </ul>
          {a && b && (
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[20rem] border-collapse text-lg">
                <caption className="sr-only">
                  {a.name} compared with {b.name}
                </caption>
                <thead>
                  <tr className="border-b-2 border-accent">
                    <th scope="col" className="p-2 text-left">Trait</th>
                    <th scope="col" className="p-2 text-center">{a.name}</th>
                    <th scope="col" className="p-2 text-center">{b.name}</th>
                  </tr>
                </thead>
                <tbody>
                  {TRAITS.map((t) => {
                    const x = a.traits[t.key];
                    const y = b.traits[t.key];
                    const cell = (v: number, win: boolean) => (
                      <td
                        className={`p-2 text-center ${win ? "bg-accent font-bold text-accent-text" : ""}`}
                      >
                        {v}
                        {win && <span> (wins)</span>}
                      </td>
                    );
                    return (
                      <tr key={t.key} className="border-b border-border">
                        <th scope="row" className="p-2 text-left font-semibold">{t.label}</th>
                        {cell(x, x > y)}
                        {cell(y, y > x)}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-2 text-base text-muted">A tie means no winner for that trait. Scores are for fun.</p>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default function CardsPage() {
  const ids = useCollection();
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-4xl font-bold">My Cards</h1>
      <p className="mt-3 text-xl">
        You have found {ids.length} of {CARDS.length} Rural Capital of Food cards.
      </p>
      <p className="mt-1 text-base text-muted">Your cards are saved on this device only.</p>
      <ul className="mt-6 grid gap-6 md:grid-cols-2">
        {CARDS.map((c, i) => (
          <li key={c.id}>{ids.includes(c.id) ? <FoodCardView card={c} /> : <CardBack number={i + 1} />}</li>
        ))}
      </ul>
      {ids.length < CARDS.length && (
        <p className="mt-6">
          <Link
            href="/photo-check"
            className="inline-flex items-center rounded-xl bg-accent px-6 py-3 text-xl font-bold text-accent-text"
          >
            Go to Photo Check
          </Link>
        </p>
      )}
      <Compare ids={ids} />
      <p className="mt-8 text-base text-muted">Scores are for fun. This is a fun check, not an official ruling.</p>
    </div>
  );
}
