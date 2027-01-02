import {memberMode} from "./lib/member-mode";
import shareImages from "./data/share-images.json";
import type { NextConfig } from "next";
const config: NextConfig = {
  env: { NEXT_PUBLIC_SA_MEMBERS: String(memberMode() !== "off"), NEXT_PUBLIC_SA_MEMBERS_DEMO: String(memberMode() === "demo") },
  async headers() {
    return [
      ...["/account/:path*", "/sign-in/:path*", "/sign-up/:path*", "/api/account/:path*", "/api/context/:path*", "/tools/pcb-art-studio/s/:code", "/pcb-art/checkout/:path*", "/api/checkout/:path*", "/models/microduck/ATTRIBUTION.txt", "/models/showcase/ATTRIBUTION.txt"].map(source => ({
        source, headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      })),
      {
        source: "/demos/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
    ];
  },
  async redirects() {
    const legacyPreview = {
      source: "/blueprint/opengraph-image",
      destination: shareImages["/blueprint"],
      permanent: false,
    };
    const movedGuides = [
      { source: "/guides/ai-cad-and-3d-printing", destination: "/blog/text-to-cad", statusCode: 301 as const },
      { source: "/guides/esp32-and-embedded-hardware", destination: "/blog/esp32-projects-for-beginners", statusCode: 301 as const },
    ];
    return [...movedGuides, ...Object.entries({
      "/discoveries/iterxlab--iterx-cli": "/software/iterxlab--iterx-cli",
      "/sponsors": "/advertise",
      "/discoveries/keven-crick--esp32-space-observatory": "/projects/keven-crick--esp32-space-observatory",
      "/software/raspberrypi--picamera2": "/projects/raspberrypi--picamera2",
      "/software/espressif--esp32-camera": "/projects/espressif--esp32-camera",
      "/software/seeed-studio--seeed_arduino_sscma": "/projects/seeed-studio--seeed_arduino_sscma",
      "/software/espressif--esp-who": "/projects/espressif--esp-who",
      "/software/espressif--esp-dl": "/projects/espressif--esp-dl",
      "/software/atopile--atopile": "/projects/atopile--atopile",
      "/software/tscircuit--tscircuit": "/projects/tscircuit--tscircuit",
      "/software/build123d--build123d": "/projects/build123d--build123d",
      "/software/cadquery--cadquery": "/projects/cadquery--cadquery",
      "/software/openscad--openscad": "/projects/openscad--openscad",
      "/discoveries/wrong-nebula--sculta": "/software/wrong-nebula--sculta",
      "/library": "/esp32-projects",
      "/projects": "/directory",
      "/tools/tolerance-insert": "/tools/heat-set-insert-calculator",
      "/tools/fab-quotes": "/tools/fab-estimator",
      "/tools/filament-picker": "/additive-manufacturing",
      "/method": "/about",
      "/recipes": "/guides",
      "/benchmarks": "/charts",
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
    })), legacyPreview];
  },
  outputFileTracingIncludes: {
    "/api/pcb-art-og": [
      "./public/pcb-art/cards/*.webp",
      "./public/brand/shipatoms-mark-128.png",
      "./public/fonts/field-mono.woff2",
      "./public/fonts/switzer-700.woff2",
      "./node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-700-normal.woff2",
      "./node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-ext-700-normal.woff2",
    ],
    "/api/flash-binary": ["./public/flash/firmware/app-pixels/*.bin"],
  },
  poweredByHeader: false,
  devIndicators: false,
  experimental: { cpus: 4 },
  turbopack: { root: process.cwd() },
};
export default config;
