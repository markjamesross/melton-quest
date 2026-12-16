/** Types for content/walk.json (the "Why a trail?" section of the Pie Trail page). */

export interface WalkSource {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** ISO date the page was read. */
  dateRead: string;
  /** The exact facts taken from this source. */
  used: string;
}

export interface WalkPoint {
  id: string;
  type: "guideline" | "statistic" | "benefit" | "evidence";
  title: string;
  text: string;
  /** Ids from `sourceList`. */
  sources: string[];
  verified: boolean;
}

/** A design idea of ours. It has no sources and is labelled as ours on the page. */
export interface WalkOurIdea {
  id: string;
  type: "our-design-idea";
  title: string;
  text: string;
}

export interface WalkSafety {
  id: string;
  type: "safety";
  title: string;
  /** Our own advice, labelled as ours. */
  ours: string;
  /** What an official source says. */
  official: string;
  sources: string[];
  verified: boolean;
}

export interface WalkFile {
  title: string;
  intro: string;
  sourceList: WalkSource[];
  points: WalkPoint[];
  ours: WalkOurIdea[];
  safety: WalkSafety;
}
