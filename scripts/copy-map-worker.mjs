// Copies MapLibre's web worker into public/, so the browser can load it as a plain file.
// Turbopack does not bundle the worker, so MapLibre fails with "Worker failed to load".
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("public/maplibre", { recursive: true });
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre/maplibre-gl-worker.mjs");
