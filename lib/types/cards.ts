export type FoodId =
  | "pork-pie"
  | "blue-stilton"
  | "melton-hunt-cake"
  | "red-leicester";

export type Protection = "PGI" | "PDO" | "none";

export type TraitKey =
  | "taste"
  | "heritage"
  | "craft"
  | "localPride"
  | "rarity";

/** Each score is a whole number from 1 to 10. */
export type TraitScores = Record<TraitKey, number>;

export interface Source {
  title: string;
  url: string;
}

export interface FoodCard {
  id: FoodId;
  name: string;
  protection: Protection;
  /** Plain-words meaning of the protection (or lack of it). */
  protectionNote: string;
  /** 3 to 4 short things to look for, in a photo or in real life. */
  lookFor: string[];
  /** 3 short fun facts. */
  facts: string[];
  traits: TraitScores;
  /** One short reason for each score. */
  traitNotes: Record<TraitKey, string>;
  funNote: string;
  /** No image is committed (licensing). Null until the owner supplies one. */
  image: string | null;
  imageNote: string;
  sources: Source[];
  /** true only when every claim on the card was read in a listed source. */
  verified: boolean;
  /** What is not verified, when verified is false. */
  unverifiedNote?: string;
}

export interface CardsFile {
  cards: FoodCard[];
}
