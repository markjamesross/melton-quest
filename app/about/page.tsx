import type { Metadata } from "next";
import ReadAloud from "@/components/ReadAloud";
import Photo from "@/components/Photo";
import WhyFacts from "@/components/why/WhyFacts";
import whyJson from "@/content/why.json";
import type { WhyFile } from "@/lib/types/why";

const why = whyJson as WhyFile;

export const metadata: Metadata = { title: "About: why Melton Quest exists | Melton Quest" };

const SPOKEN = [
  why.intro.title + ".",
  why.intro.text,
  ...why.facts.map((f) => f.text),
  why.ourIdea.title + ".",
  why.ourIdea.text,
  why.notSupported.text,
  ...why.game.map((g) => `${g.name}. ${g.text}`),
  why.maker.text,
  why.honesty.text,
].join(" ");

export default function About() {
  return (
    <div className="max-w-3xl">
      <Photo id="scenes/market" shape="banner" priority className="mb-6" />
      <h1 className="text-4xl font-bold">{why.intro.title}</h1>
      <p className="mt-4 text-xl">{why.intro.text}</p>
      <div className="mt-4">
        <ReadAloud text={SPOKEN} />
      </div>

      <h2 className="mt-10 text-3xl font-bold">What the sources say</h2>
      <p className="mt-2 text-muted">
        Each fact has a numbered link. We read every source on {why.dateRead}.
      </p>
      <div className="mt-4">
        <WhyFacts facts={why.facts} prefix="about" />
      </div>

      <div className="mt-8 rounded-xl border-2 border-dashed border-accent p-4">
        <h2 className="text-2xl font-bold">{why.ourIdea.title}</h2>
        <p className="mt-2 text-lg">{why.ourIdea.text}</p>
      </div>

      <div className="mt-6 rounded-xl border-2 border-border bg-surface p-4">
        <h2 className="text-2xl font-bold">{why.notSupported.title}</h2>
        <p className="mt-2 text-lg">{why.notSupported.text}</p>
      </div>

      <h2 className="mt-10 text-3xl font-bold">What the game does</h2>
      <ul className="mt-3 space-y-3 text-lg">
        {why.game.map((g) => (
          <li key={g.name}>
            <strong>{g.name}:</strong> {g.text}
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-3xl font-bold">{why.maker.title}</h2>
      <p className="mt-3 text-lg">{why.maker.text}</p>

      <h2 className="mt-8 text-3xl font-bold">{why.honesty.title}</h2>
      <p className="mt-3 text-lg font-semibold">{why.honesty.text}</p>
    </div>
  );
}
