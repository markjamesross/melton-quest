/** Types for content/stops.json (Pie Trail). Spec: .kiro/specs/melton-quest/design.md section 3a. */

export type LessonTheme =
  | "bank-call"
  | "fee-text"
  | "fake-shop"
  | "hi-mum"
  | "fake-refund"
  | "fake-charity";

export interface Source {
  title: string;
  url: string;
}

export interface StopLesson {
  title: string;
  /** 2 to 3 short sentences. */
  text: string;
  /** An everyday UK comparison. */
  comparison: string;
  /** One short rule to remember. */
  rule: string;
}

export interface Stop {
  id: string;
  /** Walking order, starting at 1. */
  order: number;
  name: string;
  address: string;
  lat: number;
  lon: number;
  /** Radius for the optional "I'm here" location check. Never stored. */
  radiusMetres: number;
  /** 3 to 4 short sentences. */
  story: string;
  funFact: string;
  lessonId: LessonTheme;
  lesson: StopLesson;
  accessNote: string;
  sources: Source[];
  /** True only when every fact in the stop was read in a listed source. */
  verified: boolean;
  /** What could not be verified, if anything. */
  unverified?: string[];
}

export interface StopsFile {
  stops: Stop[];
}
