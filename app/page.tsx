import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";

const WELCOME =
  "Welcome to Melton Quest. This is a friendly game about spotting scams. It is set in Melton Mowbray, the Rural Capital of Food. There is no sign-in and no rush. Pick any part to begin.";

const PARTS = [
  { href: "/shop", title: "Pie Shop", text: "Look at messages and decide if they are real or a scam." },
  { href: "/trail", title: "Pie Trail", text: "Walk round Melton and learn a safety tip at each stop." },
  { href: "/room", title: "Escape Room", text: "Solve puzzles to find your way out, using what you know." },
  { href: "/cards", title: "My Cards", text: "See the food cards you have collected with Photo Check." },
];

export default function Home() {
  return (
    <div>
      <h1 className="text-4xl font-bold">Welcome</h1>
      <p className="mt-4 max-w-2xl text-xl">{WELCOME}</p>
      <div className="mt-4">
        <ReadAloud text={WELCOME} />
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {PARTS.map((p) => (
          <li key={p.href}>
            <Link
              href={p.href}
              className="block h-full rounded-2xl border-2 border-border bg-surface p-6 hover:border-accent"
            >
              <span className="block text-2xl font-bold text-accent">{p.title}</span>
              <span className="mt-2 block">{p.text}</span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <a className="underline" href="/photo-check">Try the Photo Check test page</a>
      </p>
      <p className="mt-2">
        <a className="underline" href="/trail-test">Try the trail map test page</a>
      </p>
    </div>
  );
}
