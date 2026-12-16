import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";
import Photo, { getImage } from "@/components/Photo";
import FocusLink from "@/components/FocusLink";
import WhySection from "@/components/why/WhySection";

const WELCOME =
  "Welcome to Melton Quest. This is a friendly game about spotting scams. It is set in Melton Mowbray, the Rural Capital of Food. There is no sign-in and no rush. Pick any part to begin.";

type Part = { href: string; title: string; text: string; image?: string; art?: "envelope" | "phone" };

function Art({ kind }: { kind: "envelope" | "phone" }) {
  return (
    <div
      aria-hidden="true"
      className="flex aspect-[16/9] w-full items-center justify-center bg-accent text-accent-text"
    >
      <svg viewBox="0 0 120 80" className="h-3/4" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
        {kind === "envelope" ? (
          <>
            <rect x="12" y="16" width="96" height="56" rx="6" />
            <path d="M12 24 L60 50 L108 24" />
            <circle cx="98" cy="14" r="9" fill="currentColor" stroke="none" />
          </>
        ) : (
          <>
            <rect x="40" y="6" width="40" height="68" rx="8" />
            <path d="M54 64 H66" />
            <path d="M14 30 Q8 40 14 50 M24 25 Q14 40 24 55 M106 30 Q112 40 106 50 M96 25 Q106 40 96 55" />
          </>
        )}
      </svg>
    </div>
  );
}

const PARTS = [
  { href: "/shop", title: "Pie Shop", text: "Look at messages and decide if they are real or a scam.", image: "scenes/shop" },
  { href: "/trail", title: "Pie Trail", text: "Walk round Melton and learn a safety tip at each stop.", image: "stops/st-marys-church" },
  { href: "/room", title: "Escape Room", text: "Solve puzzles to find your way out, using what you know.", image: "scenes/room" },
  { href: "/photo-check", title: "Photo Check", text: "Snap a pork pie or some Stilton and win a food card.", image: "foods/blue-stilton" },
  { href: "/check", title: "Check a Message", text: "Got a text, email or letter you are not sure about? Paste it in and get a kind second opinion.", art: "envelope" },
  { href: "/call", title: "Practice Call", text: "Take a pretend scam phone call. The caller is a computer, so it is safe to practise.", art: "phone" },
] as const satisfies readonly Part[];

export default function Home() {
  return (
    <div>
      <Photo id="scenes/hero" shape="banner" priority className="mb-4" />
      <div className="lg:grid lg:grid-cols-[1fr_auto] lg:items-end lg:gap-x-8">
        <div>
          <h1 className="text-4xl font-bold">Welcome</h1>
          <p className="mt-3 max-w-4xl text-xl">{WELCOME}</p>
        </div>
        <div className="mt-3 lg:mt-0">
          <ReadAloud text={WELCOME} />
          <p className="mt-2">
            <FocusLink targetId="why-title" className="text-lg">
              Why we made this: read more below
            </FocusLink>
          </p>
        </div>
      </div>
      <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PARTS.map((p) => {
          const img = "image" in p && p.image ? getImage(p.image) : undefined;
          const art = "art" in p ? p.art : undefined;
          return (
            <li key={p.href}>
              <Link
                href={p.href}
                className="block h-full overflow-hidden rounded-2xl border-2 border-border bg-surface hover:border-accent"
              >
                {art ? <Art kind={art} /> : null}
                {img ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={img.src}
                    width={img.width}
                    height={img.height}
                    alt=""
                    loading="lazy"
                    className="aspect-[16/9] w-full object-cover"
                  />
                ) : null}
                <span className="block p-6">
                  <span className="block text-2xl font-bold text-accent">{p.title}</span>
                  <span className="mt-2 block">{p.text}</span>
                  {img ? (
                    <span className="mt-3 block text-sm text-muted">
                      {img.credit}, {img.licence}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-8">
        <Link className="inline-flex min-h-12 items-center underline" href="/cards">
          See the food cards you have collected
        </Link>
      </p>
      <WhySection />
    </div>
  );
}
