export type PuzzleType = "choice" | "code" | "order" | "spot";

export interface Source {
  title: string;
  url: string;
}

export interface PuzzleOption {
  id: string;
  text: string;
}

export interface Puzzle {
  id: string;
  /** 1-based position in the room. */
  order: number;
  title: string;
  type: PuzzleType;
  /** Short scene, read before the question. */
  setup: string;
  question: string;
  /** Present for choice, spot and order puzzles. */
  options?: PuzzleOption[];
  /**
   * choice: one option id. code: the digits as a string.
   * spot: every correct option id (any order).
   * order: option ids in the right order.
   */
  answer: string | string[];
  /** Gentle hints, shown one at a time, 2 to 3 of them. */
  hints: string[];
  /** Why the answer is right, in plain words. Also shown after a wrong try. */
  explanation: string;
  teachesScam: boolean;
  /** The rule to remember. Present when teachesScam is true. */
  scamLesson?: string;
  /** One digit of the safe code, revealed when solved. */
  codeDigit?: string;
  /** Left out when the puzzle states no facts (for example the final safe). */
  sources?: Source[];
  verified?: boolean;
}

export interface PuzzlesFile {
  room: {
    id: string;
    title: string;
    intro: string;
    /** The 4-digit safe code. Equals the codeDigit values in puzzle order. */
    safeCode: string;
    finish: string;
    sources: Source[];
    verified: boolean;
  };
  puzzles: Puzzle[];
}
