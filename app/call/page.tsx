import type { Metadata } from "next";
import CallPage, { type CallInfo } from "@/components/call/CallPage";
import callsJson from "@/content/calls.json";
import type { ScamCall } from "@/lib/types/calls";

export const metadata: Metadata = { title: "Practice scam call | Melton Quest" };

// Only what the player may see before the call goes to the browser: not the caller's goal or script.
const calls: CallInfo[] = (callsJson as ScamCall[])
  .map(({ id, title, level, callerName, organisation }) => ({ id, title, level, callerName, organisation }))
  .sort((a, b) => a.level - b.level);

export default function Page() {
  return <CallPage calls={calls} />;
}
