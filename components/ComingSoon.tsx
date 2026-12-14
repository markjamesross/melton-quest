import Link from "next/link";

export default function ComingSoon({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-4xl font-bold">{title}</h1>
      <p className="mt-4">This part is coming soon. Please check back later.</p>
      <p className="mt-6">
        <Link
          href="/"
          className="inline-flex items-center rounded-lg bg-accent px-6 py-2 font-semibold text-accent-text"
        >
          Back to the home page
        </Link>
      </p>
    </div>
  );
}
