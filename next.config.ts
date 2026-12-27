import shareImages from "./data/share-images.json";
import type { NextConfig } from "next";
const config: NextConfig = {
  async redirects() {
    const legacyPreview = {
      source: "/blueprint/opengraph-image",
      destination: shareImages["/blueprint"],
      permanent: false,
    };
    return Object.entries({
      "/library": "/esp32-projects",
      "/projects": "/directory",
      "/tools/tolerance-insert": "/tools/heat-set-insert-calculator",
      "/tools/fab-quotes": "/tools/fab-estimator",
      "/tools/filament-picker": "/additive-manufacturing",
      "/method": "/about",
      "/faq": "/about",
      "/recipes": "/guides",
      "/benchmarks": "/charts",
      "/submit": "/about",
      "/glossary/gerber": "/glossary/gerbers",
      "/glossary/vibe-manufacturing": "/vibe-manufacturing",
      "/glossary/drc": "/glossary/erc-drc",
      "/glossary/erc": "/glossary/erc-drc",
      "/glossary/cpl": "/glossary/cpl-pick-and-place",
      "/glossary/dfm": "/glossary/dfm-dfa",
      "/glossary/3mf": "/additive-manufacturing",
      "/glossary/browser-flasher": "/tools/esp32-pinout",
      "/glossary/build-recipe": "/guides",
      "/glossary/fab-gate": "/glossary/dfm-dfa",
      "/glossary/gridfinity": "/additive-manufacturing",
      "/glossary/parametric-cad": "/blog/text-to-cad",
      "/glossary/part-passport": "/about",
      "/glossary/prompt-to-board": "/glossary/prompt-to-pcb",
      "/glossary/prompt-to-physical": "/vibe-manufacturing",
      "/glossary/tolerance-stack-up": "/charts/3d-print-tolerance-chart",
    }).map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })).concat(legacyPreview);
  },
  poweredByHeader: false,
  devIndicators: false,
  experimental: { cpus: 4 },
  turbopack: { root: process.cwd() },
};
export default config;
