import { PillarBacklink } from "@/components/PillarBacklink";
import { LeadersLink } from "@/components/LeadersLink";
import { ReadingLayout } from "@/components/ReadingKit";
import { PageHero, SectionNav, Breadcrumb } from "@/components/PageKit";
import { Questions, Panel } from "@/components/LibraryKit";
import { Schema } from "@/components/Schema";
import ShareBar from "@/components/ShareBar";
import Subscribe from "@/components/Subscribe";
import { base, index, pageInfo } from "@/lib";
import Matrix from "./Matrix";
const path = "/compare/ai-schematic-generators",
  title = "AI schematic generators compared";
export const metadata = pageInfo(path);
const faq: [string, string][] = [
  [
    "Can a circuit diagram maker produce a PCB?",
    "Only if it keeps the electrical connections and assigns footprints. A drawing alone has no pad numbers for a board editor.",
  ],
  [
    "Can I order a board after a clean DRC?",
    "No. DRC only checks geometry, so a swapped TX and RX pair still passes. Trace the signals against both datasheets.",
  ],
  [
    "How do I test KiCad export?",
    "Export a connector, a polarized capacitor and a multi-unit IC. Reopen it on a clean machine and compare pin-to-pad assignments and net names with the original.",
  ],
];
export default function Page() {
  return (<>
    <article className="wrap blockpad illustrated workbench">
      <Schema
        path={path}
        objects={[
          {
            "@type": "Article",
            headline: title,
            url: base + path,
            author: { "@id": base + "/#org" },
          },
          {
            "@type": "FAQPage",
            mainEntity: faq.map(([name, text]) => ({
              "@type": "Question",
              name,
              acceptedAnswer: { "@type": "Answer", text },
            })),
          },
        ]}
      />
      <Breadcrumb>Comparisons</Breadcrumb>
      <PageHero detail art="featured-software" summary={index.get("/compare/ai-schematic-generators")!.summary}>
        {title}
      </PageHero>

      <ReadingLayout
        items={[
          ["overview", "Overview"],
          ["matrix", "Compare tools"],
          ["order", "Safety checks"],
          ["faq", "Questions"],
        ]}
      >
        <Panel id="overview" title="What should the generator hand back?">
          <p>
            Ask an AI schematic generator for a connection list you can review
            before you trust its drawing. A plausible schematic can still put a
            1.8 V sensor input on a 3.3 V bus.
          </p>
          <p>
            <strong>Code-first electronic design automation (EDA)</strong>{" "}
            keeps parts, connections and constraints in source files. Use it to
            repeat one sensor block across boards and review changes in Git.
          </p>
          <p>
            <strong>Prompt-to-schematic</strong> starts from a written brief.
            Give supply limits, exact part numbers and the host interface, and
            ask for a list of assumptions first.
          </p>
          <p>
            <strong>KiCad agents</strong> call local tools through the Model
            Context Protocol (MCP). Start with a read-only pin lookup, then allow
            one edit on a copy and check it in KiCad.
          </p>
          <p>
            <a href="/software/fabplane--fabdesk">fabPlane</a> bundles KiCad with
            its agent. It can draft a board from a description or sketch and
            carry it through routing and checks. A separate npm CLI handles
            parts lists and inventory.
          </p>
        </Panel>
        <Panel id="matrix" title="Nine tools by design stage">
          <p>
            Export is the file you can inspect. Test any conversion you are
            unsure of on a small project first.
          </p>
          <Matrix />
          <p>Have a working display module? <a href="/software/iterxai">IterxAI</a> can draft a carrier around its headers. Check the connector pitch and pin order against your module first.</p>
          <p>
            Project references: <a href="/projects/atopile--atopile">atopile</a>
            , <a href="/projects/tscircuit--tscircuit">tscircuit</a>,{" "}
            <a href="https://www.jitx.com/">JITX</a>,{" "}
            <a href="https://www.flux.ai/">Flux</a>,{" "}
            <a href="https://www.quilter.ai/">Quilter</a>,{" "}
            <a href="/software/ssbullock--kicad-pilot">KiCad Pilot</a>,{" "}
            <a href="/software/fabplane--fabdesk">fabPlane</a>,{" "}
            <a href="/software/kouhei1970--kouroute">KouRoute</a>,{" "}
            <a href="/software/tokitoai--tokito-mcp">Tokito MCP</a> and{" "}
            <a href="/software/cfscewed--kicad-agent">kicad-agent</a>.
          </p>
        </Panel>
        <Panel id="order" title="Before you order a board">
          {[
            "Run electrical rules checks (ERC). Explain each undriven power input and unconnected pin.",
            "Diff the netlist against the last reviewed revision. Investigate every added or removed connection.",
            "Check package pin numbers, reset states and voltage limits against the datasheet.",
            "Match the manufacturer part number (MPN) to the footprint, exposed pad, pitch and pin-one mark.",
            "Load the fabricator’s spacing and drill limits. Run design rule checks (DRC), refill copper and inspect the final Gerbers.",
          ].map((x) => (
            <p key={x}>
              <label>
                <input type="checkbox" /> {x}
              </label>
            </p>
          ))}
        </Panel>
        <Panel id="faq" title="Frequently asked questions">
          <Questions items={faq} />
        </Panel>
        <ShareBar title={title} />
        <Subscribe source="article" topic="comparison" />
        <SectionNav label="Guide sections">
          <a href="/blueprint">Blueprint</a>
          <a href="/catalog">Catalog</a>
          <a href="/mcp">MCP</a>
          <a href="/build-planner">Build planner</a>
          <a href="/newsletter">Field Notes</a>
        </SectionNav>
      </ReadingLayout>
    </article>
  <PillarBacklink path="/compare/ai-schematic-generators" /><LeadersLink from="/compare/ai-schematic-generators" /></>);
}
