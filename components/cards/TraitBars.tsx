import { TRAITS } from "@/lib/foods";
import type { FoodCard } from "@/lib/types/cards";

export default function TraitBars({ card }: { card: FoodCard }) {
  return (
    <ul className="space-y-3">
      {TRAITS.map((t) => {
        const score = card.traits[t.key];
        return (
          <li key={t.key}>
            <div className="flex items-baseline justify-between gap-2 font-semibold">
              <span>{t.label}</span>
              <span>
                {score}
                <span className="font-normal text-muted"> out of 10</span>
              </span>
            </div>
            <div
              role="img"
              aria-label={`${t.label}: ${score} out of 10`}
              className="mt-1 h-3 overflow-hidden rounded-full border border-border bg-background"
            >
              <div className="h-full bg-accent" style={{ width: `${score * 10}%` }} />
            </div>
            <p className="mt-1 text-base text-muted">{card.traitNotes[t.key]}</p>
          </li>
        );
      })}
    </ul>
  );
}
