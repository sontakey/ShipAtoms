export const iterxPages = [
  {
    slug: "iterxai",
    section: "software",
    name: "IterxAI desktop",
    summary:
      "Start with an ESP32 board and a display module. Follow the wiring from a simulated circuit to a carrier PCB and a case that fits.",
    topics: ["PCB", "EDA", "Simulation", "ESP32", "CAD"],
    keywords: ["Arduino STM32 vibe hardware BOM Gerber JLCPCB"],
    stars: 0,
    license: [],
    image: "/card-media/iterxai.webp",
    alt: "IterxAI desktop design workspace",
    source: "intro/software-hero-en-v1.webp",
  },
  {
    slug: "iterx-a1",
    section: "products",
    name: "Iterx A1 desktop PCB mill",
    summary:
      "The A1 cuts copper away to make one or two layers of traces. Learn when to mill a prototype and when to use a board house. Preorder only.",
    topics: ["PCB", "Tools", "CNC"],
    keywords: ["milling fabrication printer prototyping G-code"],
    stars: 0,
    license: [],
    image: "/card-media/iterx-a1.webp",
    alt: "Official render of the Iterx A1 desktop PCB mill",
    source: "a1-poster.jpg",
  },
  {
    slug: "iterxlab--iterx-cli",
    section: "software",
    name: "Iterx CLI and MCP server",
    summary:
      "Give a coding agent access to part pinouts, wiring checks, firmware builds and simulation. Review the fabrication package before sharing it.",
    topics: ["PCB", "Tools", "MCP", "ESP32", "Simulation"],
    keywords: [
      "@iterx/cli iterxlab/iterx-cli @iterx/builder Claude Code Codex Cursor Trae",
    ],
    stars: 13,
    license: ["Apache-2.0"],
    image: "/card-media/iterx-cli.webp",
    alt: "IterxAI wordmark",
    source: "iterxai-wordmark.svg",
  },
].map((p) => ({ ...p, href: "/" + p.section + "/" + p.slug }));
