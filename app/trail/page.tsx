import type { Metadata } from "next";
import FocusLink from "@/components/FocusLink";
import Photo from "@/components/Photo";
import Trail from "@/components/trail/Trail";
import WhyWalk from "@/components/trail/WhyWalk";
import { describeDistance, distanceMetres } from "@/components/trail/geo";
import stopsFile from "@/content/stops.json";
import type { StopsFile } from "@/lib/types/stops";

export const metadata: Metadata = { title: "Pie Trail | Melton Quest" };

export default function Page() {
  const { stops } = stopsFile as StopsFile;
  const ordered = [...stops].sort((a, b) => a.order - b.order);
  let metres = 0;
  for (let i = 1; i < ordered.length; i++) metres += distanceMetres(ordered[i - 1], ordered[i]);
  const routeText = `The trail has ${ordered.length} stops. From the first stop to the last is about ${describeDistance(metres)}, measured in straight lines. The streets may add a little.`;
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
          <p className="mt-1">
            <FocusLink targetId="why-trail-heading" className="text-lg">
              Why a trail? Read more below
            </FocusLink>
          </p>
        </div>
        <div className="hidden md:block">
          <Photo id="scenes/trail" shape="banner" priority />
        </div>
      </header>
      <div className="mt-8">
        <Trail stops={stops} />
      </div>
      <WhyWalk routeText={routeText} />
    </div>
  );
}
