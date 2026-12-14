export type MessageChannel = "email" | "text" | "call" | "letter" | "door";

export type Level = 1 | 2 | 3 | 4;

export interface Source {
  title: string;
  url: string;
}

/** One message in the Phish Pie Shop game (content/messages.json). */
export interface GameMessage {
  id: string;
  level: Level;
  channel: MessageChannel;
  /** Made-up sender name. */
  from: string;
  subject?: string;
  /** The message exactly as the player sees it. */
  body: string;
  isScam: boolean;
  /** Short plain phrases. Empty for safe messages. */
  redFlags: string[];
  /** The kind of organisation a scam pretends to be. Null for safe messages. */
  impersonates: string | null;
  /** 2 to 3 short sentences. */
  lesson: string;
  /** One everyday UK comparison (R7b). */
  comparison: string;
  /** One short rule to remember (R7c). */
  rule: string;
  /** Ids of entries in content/help.json. */
  help: string[];
  sources: Source[];
  verified: boolean;
}

/** One real-world piece of advice or helpline (content/help.json). */
export interface HelpEntry {
  id: string;
  title: string;
  what: string;
  howTo: string[];
  sources: Source[];
  verified: boolean;
}
