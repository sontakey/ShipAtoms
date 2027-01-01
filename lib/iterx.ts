export const iterxPages = [
  {
    slug: "iterxai",
    section: "software",
    name: "IterxAI desktop",
    summary:
      "IterxAI is a desktop app from a Shenzhen hardware team. It helps makers turn a project description into wiring, firmware, a circuit board and a case.",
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
      "The Iterx A1 is a desktop circuit board mill from Shenzhen-based IterxAI. It cuts copper for one-off prototypes in labs, classrooms and workshops. Preorder only.",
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
      "IterxAI’s open-source tools let developers check wiring, build firmware and simulate hardware from a terminal or a coding agent.",
    topics: ["PCB", "Tools", "MCP", "ESP32", "Simulation"],
    keywords: [
      "@iterx/cli iterxlab/iterx-cli @iterx/builder Claude Code Codex Cursor Trae",
    ],
    stars: 13,
    repo: "iterxlab/iterx-cli",
    pushed: "2026-12-28T14:28:02Z",
    license: ["Apache-2.0"],
    image: "/card-media/iterx-cli.webp",
    alt: "IterxAI wordmark",
    source: "iterxai-wordmark.svg",
  },
].map((p) => ({ ...p, href: "/" + p.section + "/" + p.slug }));
