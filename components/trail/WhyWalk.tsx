import ReadAloud from "@/components/ReadAloud";
import walkFile from "@/content/walk.json";
import type { WalkFile } from "@/lib/types/walk";

const walk = walkFile as WalkFile;

/** "Why a trail?" section. `routeText` is the real stop count and distance, worked out by the page. */
export default function WhyWalk({ routeText }: { routeText: string }) {
  const num = (id: string) => walk.sourceList.findIndex((s) => s.id === id) + 1;
  const spoken = [
    walk.title,
    walk.intro,
    ...walk.points.map((p) => `${p.title}. ${p.text}`),
    ...walk.ours.map((o) => `${o.title}. ${o.text}`),
    routeText,
    `${walk.safety.title}. ${walk.safety.ours} ${walk.safety.official}`,
  ].join(" ");

  return (
    <section
      aria-labelledby="why-trail-heading"
      className="mt-10 rounded-2xl border-2 border-border bg-surface p-4 md:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="why-trail-heading" tabIndex={-1} className="scroll-mt-4 text-3xl font-bold focus:outline-4 focus:outline-offset-4 focus:outline-accent">
          {walk.title}
        </h2>
        <ReadAloud text={spoken} />
      </div>
      <p className="mt-2 text-lg leading-relaxed">{walk.intro}</p>

      <ul className="mt-4 grid list-none grid-cols-[minmax(0,1fr)] gap-4 p-0 md:grid-cols-2">
        {walk.points.map((p) => (
          <li
            key={p.id}
            className="rounded-xl border-2 border-border bg-background p-4"
          >
            <h3 className="text-xl font-bold">{p.title}</h3>
            <p className="mt-1 leading-relaxed">{p.text}</p>
            <p className="mt-1 flex flex-wrap items-center gap-x-1 text-sm text-muted">
              Source:
              {p.sources.map((id) => (
                <a
                  key={id}
                  href={`#source-${id}`}
                  aria-label={`Source ${num(id)}`}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-semibold text-accent underline"
                >
                  {num(id)}
                </a>
              ))}
            </p>
          </li>
        ))}
        {walk.ours.map((o) => (
          <li
            key={o.id}
            className="rounded-xl border-2 border-dashed border-accent bg-background p-4"
          >
            <h3 className="text-xl font-bold">{o.title}</h3>
            <p className="mt-1 leading-relaxed">{o.text}</p>
          </li>
        ))}
        <li className="rounded-xl border-2 border-border bg-background p-4">
          <h3 className="text-xl font-bold">This trail</h3>
          <p className="mt-1 leading-relaxed">{routeText}</p>
        </li>
      </ul>

      <div className="mt-4 rounded-xl border-2 border-accent bg-background p-4">
        <h3 className="text-xl font-bold">{walk.safety.title}</h3>
        <p className="mt-1 leading-relaxed">{walk.safety.ours}</p>
        <p className="mt-2 leading-relaxed">
          {walk.safety.official}{" "}
          {walk.safety.sources.map((id) => (
            <a
              key={id}
              href={`#source-${id}`}
              aria-label={`Source ${num(id)}`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center font-semibold text-accent underline"
            >
              ({num(id)})
            </a>
          ))}
        </p>
      </div>

      <h3 className="mt-6 text-xl font-bold">Sources</h3>
      <p className="text-sm text-muted">All read on 16 December 2026.</p>
      <ol className="m-0 mt-2 list-none p-0">
        {walk.sourceList.map((s, i) => (
          <li
            key={s.id}
            id={`source-${s.id}`}
            className="scroll-mt-4 border-t border-border py-1 first:border-t-0"
          >
            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center break-words font-semibold text-accent underline"
            >
              <span>
                {i + 1}. {s.title}
                <span className="font-normal text-foreground"> ({s.publisher})</span>
                <span className="sr-only"> opens in a new tab</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </section>
  );
}
