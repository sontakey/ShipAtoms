import { Schema } from "@/components/Schema";
import { Breadcrumb, PageHero } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import { pageInfo } from "@/lib";

export const metadata = pageInfo("/faq");

const faqs = [
  {
    q: "What is ShipAtoms?",
    a: "ShipAtoms is an educational catalog of open hardware, firmware, AI design tools and fabrication guides. It helps you follow a device from a circuit and its code to a working prototype.",
  },
  {
    q: "Is ShipAtoms a shop?",
    a: "No. ShipAtoms is a reference library for learning and building. Project pages link to source repositories and, where useful, to parts or boards, but the site is not a store.",
  },
  {
    q: "Where do I find ESP32 projects and Physical AI builds?",
    a: "Start with the ESP32 projects hub for boards, firmware and beginner builds, or the Physical AI hub for robots that sense, decide and move. The directory lists every catalog project and can be filtered by chip, platform or license.",
  },
  {
    q: "Which tools and guides are on the site?",
    a: "ShipAtoms includes hardware tools such as the ESP32 pinout explorer, the heat-set insert calculator and the fab estimator, plus build guides, reference charts, comparisons and a glossary. The hardware studio shows official device photos and interactive 3D models.",
  },
  {
    q: "What is the ShipAtoms MCP server?",
    a: "The ShipAtoms MCP server lets an AI assistant look up catalog projects, guides and tools. The MCP page explains how to connect it and what it can return.",
  },
  {
    q: "How does ShipAtoms count projects?",
    a: "The catalog records public repository metadata. A repository can belong to several collections, and each project has one page, so collection counts can overlap. Stars and licenses are snapshots, so check the linked repository for current terms.",
  },
  {
    q: "What is Field Notes?",
    a: "Field Notes is the weekly ShipAtoms newsletter. It covers top vibe-manufacturing projects, with parts lists, source files and a test to try at your bench.",
  },
];

export default function FaqPage() {
  return (
    <article className="wrap blockpad">
      <Schema
        path="/faq"
        objects={[
          {
            "@type": "FAQPage",
            mainEntity: faqs.map((item) => ({
              "@type": "Question",
              name: item.q,
              acceptedAnswer: { "@type": "Answer", text: item.a },
            })),
          },
        ]}
      />
      <Breadcrumb>ShipAtoms FAQ</Breadcrumb>
      <PageHero
        art="projects"
        summary="Short answers about the catalog, ESP32 projects, Physical AI, hardware tools, the MCP server and Field Notes."
      >
        ShipAtoms FAQ
      </PageHero>
      <div className="about-panels">
        {faqs.map((item) => (
          <Panel key={item.q} title={item.q} art="projects">
            <p>{item.a}</p>
          </Panel>
        ))}
      </div>
      <p>
        <a href="/directory">Browse the directory</a>
        {" · "}
        <a href="/esp32-projects">ESP32 projects</a>
        {" · "}
        <a href="/physical-ai">Physical AI</a>
        {" · "}
        <a href="/tools">Tools</a>
        {" · "}
        <a href="/mcp">ShipAtoms MCP</a>
        {" · "}
        <a href="/about">About ShipAtoms</a>
      </p>
    </article>
  );
}
