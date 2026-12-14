import Link from "next/link";

export default function CardBack({ number }: { number: number }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center rounded-3xl border-4 border-accent bg-accent p-2 text-center text-accent-text shadow">
      <div className="flex w-full flex-col items-center gap-3 rounded-2xl border-2 border-accent-text/60 px-4 py-10">
        <p className="text-sm font-semibold uppercase tracking-wide">Rural Capital of Food</p>
        <p aria-hidden="true" className="text-6xl font-bold">?</p>
        <p className="text-xl font-bold">Card {number} not found yet</p>
        <Link
          href="/photo-check"
          className="inline-flex items-center rounded-lg bg-accent-text px-5 py-2 font-semibold text-accent"
        >
          Find this one with Photo Check
        </Link>
      </div>
    </div>
  );
}
