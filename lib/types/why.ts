/** Types for content/why.json (home page "Why Melton Quest exists" and /about). */

export interface WhySource {
  title: string;
  publisher: string;
  url: string;
}

export interface WhyFact {
  id: string;
  /** True if the fact also shows on the home page. */
  home: boolean;
  text: string;
  /** At least one. Every source was fetched and read; see docs/why-sources.md. */
  sources: WhySource[];
  verified: boolean;
}

export interface WhyBlock {
  title: string;
  text: string;
}

export interface WhyFile {
  type: "why";
  /** Date the sources were read, YYYY-MM-DD. */
  dateRead: string;
  intro: WhyBlock;
  facts: WhyFact[];
  ourIdea: WhyBlock;
  game: { name: string; text: string }[];
  maker: WhyBlock;
  honesty: WhyBlock;
  notSupported: WhyBlock;
}
