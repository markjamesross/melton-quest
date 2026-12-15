import type { Source } from "./messages";

export type CallLevel = 1 | 2 | 3;

export type Tactic =
  | "urgency"
  | "fear"
  | "authority"
  | "secrecy"
  | "kindness"
  | "stay-on-the-line";

/** One practice scam call (content/calls.json). The caller is an AI actor. */
export interface ScamCall {
  id: string;
  /** Plain title shown to the player. */
  title: string;
  level: CallLevel;
  /** Made-up caller name. */
  callerName: string;
  /** Made-up organisation. Never a real brand. */
  organisation: string;
  /** Tone for the voice: polite at first, then pushy. */
  voiceNote: string;
  /** First thing the caller says. */
  openingLine: string;
  /** What the scammer wants. For reviewers and the debrief, not shown before the call. */
  goal: string;
  tactics: Tactic[];
  /** 3 to 5 lines the caller may use if the player hesitates. */
  escalation: string[];
  /** Things the caller must never ask for or say. */
  forbidden: string[];
  /** What a good player does. */
  winSignals: string[];
  debrief: {
    /** Each tactic used, explained in plain words. */
    tactics: string[];
    /** One short rule to remember. */
    rule: string;
  };
  /** Ids of entries in content/messages.json. */
  lessonIds: string[];
  /** Ids of entries in content/help.json. */
  helpIds: string[];
  /** Template for the AI actor. Placeholders are filled from the fields above. */
  systemPrompt: string;
  sources: Source[];
  /** True only where every tactic above was read in the cited sources. */
  verified: boolean;
  /** Set when verified is false: which part was not read. */
  unverifiedNote?: string;
}

