import Photo from "@/components/Photo";
import TraitBars from "@/components/cards/TraitBars";
import type { FoodCard } from "@/lib/types/cards";

function Badge({ card }: { card: FoodCard }) {
  const label = card.protection === "none" ? "No legal protection" : `${card.protection} protected name`;
  return (
    <span className="inline-block rounded-full border-2 border-accent bg-background px-3 py-0.5 text-base font-bold text-accent">
      {label}
    </span>
  );
}

/** A Top Trumps style card: header band, photo, protection badge, 5 trait bars. */
export default function FoodCardView({ card }: { card: FoodCard }) {
  return (
    <article
      aria-label={`${card.name} card`}
      className="mx-auto w-full max-w-md rounded-3xl border-4 border-accent bg-surface p-2 shadow-lg"
    >
      <div className="overflow-hidden rounded-2xl border-2 border-border">
        <header className="bg-accent px-4 py-3 text-accent-text">
          <p className="text-sm font-semibold uppercase tracking-wide">Rural Capital of Food</p>
          <h2 className="text-2xl font-bold leading-tight">{card.name}</h2>
        </header>
        <div className="space-y-4 p-4">
          <Photo id={`foods/${card.id}`} shape="card" />
          <div>
            <Badge card={card} />
            <p className="mt-2 text-base">{card.protectionNote}</p>
          </div>
          <section aria-labelledby={`${card.id}-scores`}>
            <h3 id={`${card.id}-scores`} className="mb-2 text-lg font-bold">
              Scores
            </h3>
            <TraitBars card={card} />
          </section>
          <section>
            <h3 className="text-lg font-bold">What to look for</h3>
            <ul className="mt-1 list-disc space-y-1 pl-6">
              {card.lookFor.map((l) => (
                <li key={l}>{l}</li>
              ))}
            </ul>
          </section>
          <section>
            <h3 className="text-lg font-bold">Three facts</h3>
            <ul className="mt-1 list-disc space-y-1 pl-6">
              {card.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
          <p className="border-t-2 border-border pt-3 text-base text-muted">
            Scores are for fun. This is a fun check, not an official ruling.
          </p>
        </div>
      </div>
    </article>
  );
}
