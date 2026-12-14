import cards from "../../content/cards.json";
import type { CardsFile } from "./cards";

// Compile-time check: the JSON must match the type.
export const cardsFile: CardsFile = cards as CardsFile;
