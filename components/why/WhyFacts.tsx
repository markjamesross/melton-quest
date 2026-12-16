import type { WhyFact, WhySource } from "@/lib/types/why";

/** Numbers sources by first appearance, one number per URL. */
export function numberSources(facts: WhyFact[]): WhySource[] {
  const list: WhySource[] = [];
  for (const f of facts) {
    for (const s of f.sources) {
      if (!list.some((x) => x.url === s.url)) list.push(s);
    }
  }
  return list;
}

/**
 * Facts with numbered source links, then the numbered source list.
 * `prefix` keeps anchor ids unique if two lists are on one page.
 */
export default function WhyFacts({ facts, prefix }: { facts: WhyFact[]; prefix: string }) {
  const sources = numberSources(facts);
  const num = (url: string) => sources.findIndex((s) => s.url === url) + 1;
  return (
    <div>
      <ul className="space-y-4">
        {facts.map((f) => (
          <li key={f.id} className="text-lg leading-relaxed">
            {f.text}
            {f.sources.map((s) => (
              <a
                key={s.url}
                href={`#${prefix}-src-${num(s.url)}`}
                aria-label={`Source ${num(s.url)}: ${s.publisher}`}
                className="ml-1 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg font-bold text-accent underline"
              >
                [{num(s.url)}]
              </a>
            ))}
          </li>
        ))}
      </ul>
      <h3 className="mt-6 text-xl font-bold">Sources</h3>
      <ol className="mt-2 space-y-2">
        {sources.map((s, i) => (
          <li key={s.url} id={`${prefix}-src-${i + 1}`} className="flex gap-2 scroll-mt-4">
            <span className="flex min-h-11 min-w-8 items-center font-bold">{i + 1}.</span>
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center py-1 text-accent underline [overflow-wrap:anywhere]"
            >
              {s.title}, {s.publisher} (opens in a new tab)
            </a>
          </li>
        ))}
      </ol>
    </div>
  );
}
