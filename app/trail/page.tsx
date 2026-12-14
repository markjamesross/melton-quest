import type { Metadata } from "next";
import Photo from "@/components/Photo";
import Trail from "@/components/trail/Trail";
import stopsFile from "@/content/stops.json";
import type { StopsFile } from "@/lib/types/stops";

export const metadata: Metadata = { title: "Pie Trail | Melton Quest" };

export default function Page() {
  const { stops } = stopsFile as StopsFile;
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6">
      <header className="grid items-center gap-4 md:grid-cols-2">
        <div>
          <h1 className="text-4xl font-bold">Pie Trail</h1>
          <p className="mt-3 text-lg leading-relaxed">
            Take a walk round Melton Mowbray&apos;s famous places. There are six
            stops. Each one has a short story, and each one unlocks a safety tip
            to help you spot a scam.
          </p>
          <p className="mt-3 text-lg leading-relaxed">
            You can walk it for real, or play at home from your chair. There is
            no hurry and no timer.
          </p>
        </div>
        <Photo id="scenes/trail" shape="banner" priority />
      </header>
      <div className="mt-8">
        <Trail stops={stops} />
      </div>
    </div>
  );
}
