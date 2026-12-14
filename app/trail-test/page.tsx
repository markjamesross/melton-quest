"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";

// Browser key by design: it only allows map reads, from our own site addresses.
const API_KEY = process.env.NEXT_PUBLIC_LOCATION_API_KEY;
const STYLE_URL = `https://maps.geo.us-east-1.amazonaws.com/v2/styles/Standard/descriptor?key=${API_KEY}`;

// Section 3a of design.md. Stop 2 is approximate.
const STOPS: { name: string; lat: number; lon: number }[] = [
  { name: "1. Ye Olde Pork Pie Shoppe", lat: 52.76529, lon: -0.88746 },
  { name: "2. The Swan Inn (approximate point)", lat: 52.7644, lon: -0.8865 },
  { name: "3. The Melton Cheeseboard", lat: 52.76484, lon: -0.88477 },
  { name: "4. Melton Carnegie Museum", lat: 52.76464, lon: -0.88089 },
  { name: "5. Melton Mowbray Market", lat: 52.76768, lon: -0.88868 },
  { name: "6. St Mary's Church", lat: 52.7636, lon: -0.8859 },
];

export default function TrailTest() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!API_KEY || !box.current) return;
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    // Loaded in the browser only: maplibre starts a web worker, which must not run during the server build.
    import("maplibre-gl").then(
      ({ Map, Marker, NavigationControl, Popup, setWorkerUrl }) => {
        setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        if (cancelled || !box.current) return;
        map = new Map({
          container: box.current,
          style: STYLE_URL,
          center: [-0.8865, 52.7645],
          zoom: 15,
        });
        map.addControl(new NavigationControl(), "top-right");
        for (const s of STOPS) {
          new Marker()
            .setLngLat([s.lon, s.lat])
            .setPopup(new Popup().setText(s.name))
            .addTo(map);
        }
        map.on("error", (e) =>
          console.error("map error:", e.error?.message ?? String(e.error)),
        );
      },
    );
    return () => {
      cancelled = true;
      map?.remove();
    };
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl p-8 text-lg leading-relaxed">
      <h1 className="text-3xl font-bold">Trail map test</h1>
      {API_KEY ? (
        <>
          <div
            ref={box}
            className="mt-4 h-[480px] w-full rounded border"
            aria-label="Map of the six trail stops in Melton Mowbray"
          />
        </>
      ) : (
        <p className="mt-4">
          The map is not switched on here yet. It needs the setting
          NEXT_PUBLIC_LOCATION_API_KEY.
        </p>
      )}
    </main>
  );
}
