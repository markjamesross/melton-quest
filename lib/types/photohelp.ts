/** Types for content/photohelp.json (help on the Photo Check page). */

export interface HelpSource {
  title: string;
  publisher: string;
  url: string;
}

/** A fact or step. If it has `sources`, it also has an honest `verified` flag. */
export interface HelpItem {
  id: string;
  text: string;
  sources?: HelpSource[];
  verified?: boolean;
  note?: string;
}

export interface HelpBlock {
  title: string;
  text: string;
  sources?: HelpSource[];
  verified?: boolean;
  note?: string;
}

export interface PhoneHelp {
  id: "iphone" | "android";
  name: string;
  steps: HelpItem[];
  alternative: HelpBlock;
  blocked: HelpBlock & { steps: string[] };
}

export interface PhotoHelpContent {
  why: { title: string; text: string; facts: HelpItem[] };
  intro: { title: string; text: string };
  phones: PhoneHelp[];
  tips: { id: string; title: string; text: string }[];
  trouble: { title: string; items: { id: string; title: string; text: string }[] };
  privacy: { title: string; text: string };
  readAloud: string;
}
