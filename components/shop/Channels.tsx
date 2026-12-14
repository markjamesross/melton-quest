import type { GameMessage } from "@/lib/types/messages";

/** Splits "Caller: 'Hello...'" style call and door text into a label and speech. */
function splitSpeech(body: string): { label: string; speech: string } {
  const m = body.match(/^([\s\S]*?)(?:\s+says?)?:\s*['"“‘]([\s\S]*)['"”’]\s*$/);
  if (m) return { label: m[1].trim(), speech: m[2].trim() };
  return { label: "", speech: body };
}

function Envelope() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7 shrink-0 text-accent" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3.5 6.5 8.5 7 8.5-7" />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-8 w-8 shrink-0" fill="currentColor">
      <path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11 11 0 0 0 3.5.55 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.2.2 2.4.55 3.5a1 1 0 0 1-.25 1z" />
    </svg>
  );
}

export function Email({ m }: { m: GameMessage }) {
  return (
    <div className="overflow-hidden rounded-xl border-2 border-border bg-surface shadow-sm">
      <div className="flex items-start gap-3 border-b-2 border-border bg-background p-4">
        <Envelope />
        <dl className="min-w-0 flex-1 break-words">
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">From:</dt>
            <dd>{m.from}</dd>
          </div>
          <div className="flex flex-wrap gap-x-2">
            <dt className="font-semibold">Subject:</dt>
            <dd>{m.subject}</dd>
          </div>
        </dl>
      </div>
      <p className="whitespace-pre-line break-words p-4 text-lg">{m.body}</p>
    </div>
  );
}

export function Text({ m }: { m: GameMessage }) {
  return (
    <div className="mx-auto max-w-md rounded-[2rem] border-4 border-foreground bg-surface p-4 shadow-md">
      <div aria-hidden="true" className="mx-auto mb-3 h-2 w-16 rounded-full bg-foreground" />
      <p className="mb-2 text-center text-sm font-semibold text-muted">Text message from {m.from}</p>
      <div className="rounded-2xl rounded-bl-sm border-2 border-border bg-background p-4 text-lg break-words">
        {m.body}
      </div>
    </div>
  );
}

export function Call({ m }: { m: GameMessage }) {
  const { label, speech } = splitSpeech(m.body);
  return (
    <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] border-4 border-foreground bg-surface shadow-md">
      <div className="flex items-center gap-3 bg-foreground p-4 text-background">
        <PhoneIcon />
        <div>
          <p className="text-sm">Your phone is ringing</p>
          <p className="text-lg font-bold">{label || m.from}</p>
        </div>
      </div>
      <div className="p-4">
        <p className="mb-2 text-sm font-semibold text-muted">What the caller says:</p>
        <div className="rounded-2xl rounded-tl-sm border-2 border-border bg-background p-4 text-lg break-words">
          “{speech}”
        </div>
      </div>
    </div>
  );
}

export function Letter({ m }: { m: GameMessage }) {
  return (
    <div className="mx-auto max-w-xl rounded-sm border border-border bg-[#fffdf5] p-6 shadow-md sm:p-8">
      <p className="text-sm text-muted">A letter from {m.from}</p>
      {m.subject ? <p className="mt-2 text-xl font-bold">{m.subject}</p> : null}
      <p className="mt-3 whitespace-pre-line font-serif text-lg break-words">{m.body}</p>
    </div>
  );
}

export function Door({ m }: { m: GameMessage }) {
  const { label, speech } = splitSpeech(m.body);
  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-t-[5rem] border-4 border-foreground bg-[#c9a77c] px-4 pb-4 pt-12 sm:px-8">
        <div aria-hidden="true" className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full border-4 border-foreground bg-surface text-xl">
          🔔
        </div>
        <p className="mb-2 text-center text-sm font-semibold">Someone is at the shop door</p>
        <div className="rounded-2xl border-2 border-border bg-surface p-4 text-lg break-words">
          {label ? <p className="font-semibold">{label} says:</p> : null}
          <p className="mt-1">“{speech}”</p>
        </div>
      </div>
      <div aria-hidden="true" className="h-3 rounded-b bg-foreground" />
    </div>
  );
}

export function Channel({ m }: { m: GameMessage }) {
  switch (m.channel) {
    case "email":
      return <Email m={m} />;
    case "text":
      return <Text m={m} />;
    case "call":
      return <Call m={m} />;
    case "letter":
      return <Letter m={m} />;
    case "door":
      return <Door m={m} />;
  }
}

/** Plain text for read-aloud. */
export function spokenMessage(m: GameMessage): string {
  const how = { email: "An email", text: "A text message", call: "A phone call", letter: "A letter", door: "Someone at the door" }[m.channel];
  const subject = m.subject ? ` Subject: ${m.subject}.` : "";
  return `${how} from ${m.from}.${subject} ${m.body}`;
}
