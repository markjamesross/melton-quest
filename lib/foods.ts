import { useSyncExternalStore } from "react";
import cardsFile from "@/content/cards.json";
import type { CardsFile, FoodCard, FoodId, TraitKey } from "@/lib/types/cards";

export const CARDS: FoodCard[] = (cardsFile as CardsFile).cards;

export function getCard(id: string): FoodCard | undefined {
  return CARDS.find((c) => c.id === id);
}

export const TRAITS: { key: TraitKey; label: string }[] = [
  { key: "taste", label: "Taste" },
  { key: "heritage", label: "Heritage" },
  { key: "craft", label: "Craft" },
  { key: "localPride", label: "Local pride" },
  { key: "rarity", label: "Rarity" },
];

// The collection lives only in this browser. Nothing is sent anywhere.
const KEY = "mq:cards";
const EVENT = "mq:cards-changed";
const EMPTY: FoodId[] = [];
let cache: { raw: string | null; ids: FoodId[] } = { raw: null, ids: EMPTY };

function read(): FoodId[] {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cache.raw) return cache.ids;
  let ids: FoodId[] = EMPTY;
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed)) ids = parsed.filter((x): x is FoodId => CARDS.some((c) => c.id === x));
  } catch {
    ids = EMPTY;
  }
  cache = { raw, ids };
  return ids;
}

export function addCard(id: FoodId): void {
  const ids = read();
  if (ids.includes(id)) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify([...ids, id]));
  } catch {
    // Storage may be blocked (private mode). The card is still shown this time.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

/** The ids of the cards this player has found, in the order found. */
export function useCollection(): FoodId[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
