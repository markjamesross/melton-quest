"use client";

import { useEffect, useRef } from "react";
import "maplibre-gl/dist/maplibre-gl.css";
import type { Stop } from "@/lib/types/stops";

// Browser key by design: it only allows map reads, from our own site addresses.
const API_KEY = process.env.NEXT_PUBLIC_LOCATION_API_KEY;
const STYLE_URL = `https://maps.geo.us-east-1.amazonaws.com/v2/styles/Standard/descriptor?key=${API_KEY}`;

export const MAP_AVAILABLE = Boolean(API_KEY);

function markerStyle(el: HTMLElement, selected: boolean, unlocked: boolean) {
  el.style.background = selected ? "#1f1b16" : unlocked ? "#1d6b3a" : "#9a3412";
  el.style.zIndex = selected ? "2" : "1";
  el.setAttribute("aria-pressed", String(selected));
}

export default function TrailMap({
  stops,
  selectedId,
  unlockedIds,
  onSelect,
}: {
  stops: Stop[];
  selectedId: string | null;
  unlockedIds: string[];
  onSelect: (id: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const markers = useRef<Map<string, HTMLElement>>(new Map());
  const onSelectRef = useRef(onSelect);
  const viewRef = useRef({ selectedId, unlockedIds });
  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    if (!API_KEY || !box.current) return;
    let map: import("maplibre-gl").Map | undefined;
    let cancelled = false;
    const els = markers.current;
    // Loaded in the browser only: maplibre starts a web worker, which must not run during the server build.
    import("maplibre-gl").then(
      ({ Map, Marker, NavigationControl, LngLatBounds, setWorkerUrl }) => {
        setWorkerUrl("/maplibre/maplibre-gl-worker.mjs");
        if (cancelled || !box.current) return;
        const m = new Map({
          container: box.current,
          style: STYLE_URL,
          center: [-0.8865, 52.7645],
          zoom: 15,
        });
        map = m;
        m.addControl(new NavigationControl(), "top-right");
        const bounds = new LngLatBounds();
        for (const s of stops) {
          const el = document.createElement("button");
          el.type = "button";
          el.textContent = String(s.order);
          el.setAttribute("aria-label", `Stop ${s.order}: ${s.name}`);
          el.className = "mq-trail-marker";
          Object.assign(el.style, {
            width: "2.75rem",
            height: "2.75rem",
            borderRadius: "9999px",
            border: "3px solid #fff",
            color: "#fff",
            fontWeight: "700",
            fontSize: "1.1rem",
            cursor: "pointer",
            boxShadow: "0 2px 6px rgba(0,0,0,.5)",
          });
          markerStyle(
            el,
            viewRef.current.selectedId === s.id,
            viewRef.current.unlockedIds.includes(s.id),
          );
          el.addEventListener("click", () => onSelectRef.current(s.id));
          els.set(s.id, el);
          new Marker({ element: el }).setLngLat([s.lon, s.lat]).addTo(m);
          bounds.extend([s.lon, s.lat]);
        }
        m.fitBounds(bounds, { padding: 60, animate: false, maxZoom: 16 });
        m.on("load", () => {
          m.addSource("trail-line", {
            type: "geojson",
            data: {
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: stops.map((s) => [s.lon, s.lat]),
              },
            },
          });
          m.addLayer({
            id: "trail-line",
            type: "line",
            source: "trail-line",
            layout: { "line-cap": "round", "line-join": "round" },
            paint: {
              "line-color": "#9a3412",
              "line-width": 4,
              "line-dasharray": [2, 2],
            },
          });
        });
        m.on("error", (e) =>
          console.error("map error:", e.error?.message ?? String(e.error)),
        );
      },
    );
    return () => {
      cancelled = true;
      els.clear();
      map?.remove();
    };
  }, [stops]);

  useEffect(() => {
    viewRef.current = { selectedId, unlockedIds };
    for (const [id, el] of markers.current) {
      const sel = id === selectedId;
      markerStyle(el, sel, unlockedIds.includes(id));
    }
  }, [selectedId, unlockedIds, stops]);

  return (
    <div
      ref={box}
      role="region"
      aria-label="Map of the six trail stops in Melton Mowbray. The list of stops has the same information."
      className="h-80 w-full overflow-hidden rounded-2xl border-2 border-border lg:h-[60vh] lg:min-h-80"
    />
  );
}
