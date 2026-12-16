import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";
import Photo from "@/components/Photo";
import whyJson from "@/content/why.json";
import type { WhyFile } from "@/lib/types/why";
import WhyFacts from "./WhyFacts";

const why = whyJson as WhyFile;

/** Plain text for the Read this aloud button: no source numbers. */
function spoken(facts: { text: string }[]): string {
  return [
    why.intro.title + ".",
    why.intro.text,
    ...facts.map((f) => f.text),
    why.ourIdea.title + ".",
    why.ourIdea.text,
    ...why.game.map((g) => `${g.name}. ${g.text}`),
    why.maker.text,
    why.honesty.text,
  ].join(" ");
}

/** Home page section: the short version. Full version is on /about. */
export default function WhySection() {
  const facts = why.facts.filter((f) => f.home);
  return (
    <section
      aria-labelledby="why-title"
      className="mt-10 rounded-2xl border-2 border-border bg-surface p-5 sm:p-8"
    >
      <h2 id="why-title" tabIndex={-1} className="text-3xl font-bold focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent">
        {why.intro.title}
      </h2>
      <p className="mt-3 max-w-2xl text-xl">{why.intro.text}</p>
      <div className="mt-4">
        <ReadAloud text={spoken(facts)} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="max-w-2xl">
          <WhyFacts facts={facts} prefix="home" />
        </div>
        <Photo id="scenes/trail" shape="card" className="self-start" />
      </div>

      <div className="mt-6 max-w-2xl rounded-xl border-2 border-dashed border-accent p-4">
        <h3 className="text-xl font-bold">{why.ourIdea.title}</h3>
        <p className="mt-2 text-lg">{why.ourIdea.text}</p>
      </div>

      <h3 className="mt-6 text-xl font-bold">What the game does</h3>
      <ul className="mt-2 max-w-2xl space-y-2 text-lg">
        {why.game.map((g) => (
          <li key={g.name}>
            <strong>{g.name}:</strong> {g.text}
          </li>
        ))}
      </ul>

      <p className="mt-6 max-w-2xl text-lg">{why.maker.text}</p>
      <p className="mt-3 max-w-2xl text-lg font-semibold">{why.honesty.text.split(". ")[0]}.</p>

      <p className="mt-4">
        <Link
          href="/about"
          className="inline-flex min-h-12 items-center rounded-lg border-2 border-accent px-4 font-bold text-accent underline"
        >
          More about why
        </Link>
      </p>
    </section>
  );
}
