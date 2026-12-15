import Link from "next/link";
import ReadAloud from "@/components/ReadAloud";
import Photo, { getImage } from "@/components/Photo";

const WELCOME =
  "Welcome to Melton Quest. This is a friendly game about spotting scams. It is set in Melton Mowbray, the Rural Capital of Food. There is no sign-in and no rush. Pick any part to begin.";

const PARTS = [
  { href: "/shop", title: "Pie Shop", text: "Look at messages and decide if they are real or a scam.", image: "scenes/shop" },
  { href: "/trail", title: "Pie Trail", text: "Walk round Melton and learn a safety tip at each stop.", image: "stops/st-marys-church" },
  { href: "/room", title: "Escape Room", text: "Solve puzzles to find your way out, using what you know.", image: "scenes/room" },
  { href: "/photo-check", title: "Photo Check", text: "Snap a pork pie or some Stilton and win a food card.", image: "foods/blue-stilton" },
];

export default function Home() {
  return (
    <div>
      <Photo id="scenes/hero" shape="natural" priority className="mb-8" />
      <h1 className="text-4xl font-bold">Welcome</h1>
      <p className="mt-4 max-w-2xl text-xl">{WELCOME}</p>
      <div className="mt-4">
        <ReadAloud text={WELCOME} />
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2">
        {PARTS.map((p) => {
          const img = getImage(p.image);
          return (
            <li key={p.href}>
              <Link
                href={p.href}
                className="block h-full overflow-hidden rounded-2xl border-2 border-border bg-surface hover:border-accent"
              >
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
        <Link className="underline" href="/cards">
          See the food cards you have collected
        </Link>
      </p>
    </div>
  );
}
