import leaders from "@/data/leaders.json";

const bySource: Record<string, string[]> = {
  "/trends": [],
  "/top": [],
  "/pcb-tools": ["ai-pcb-design", "ai-schematic-generators", "pcb-as-code", "fab-mcps"],
  "/compare/ai-schematic-generators": ["ai-schematic-generators", "pcb-as-code"],
  "/compare/atopile-vs-tscircuit": ["pcb-as-code", "ai-schematic-generators"],
  "/compare/pcb-design-software": ["ai-pcb-design", "pcb-as-code"],
  "/compare/zoo-kittycad-vs-build123d": ["text-to-cad", "cad-as-code"],
  "/guides/vibe-manufacturing-platforms": ["end-to-end", "ai-pcb-design", "fab-mcps"],
  "/guides/vibe-hardware": ["end-to-end", "ai-pcb-design", "text-to-cad"],
  "/guides/prompt-to-hardware-prototype": ["end-to-end", "parts-bom"],
  "/guides/prototype-to-manufacturing": ["fab-mcps", "parts-bom"],
  "/blog/ai-pcb-design-tools": ["ai-pcb-design", "ai-schematic-generators"],
  "/blog/text-to-cad": ["text-to-cad", "cad-as-code"],
  "/directory/body": ["cad-as-code", "text-to-cad"],
  "/directory/fab": ["fab-mcps", "parts-bom"],
  "/directory/board": ["boards"],
  "/products": ["boards"],
  "/physical-ai": ["physical-ai", "hardware-benchmarks"],
  "/guides/physical-ai-and-open-robotics": ["physical-ai"],
  "/collections/open-wearables": ["open-wearables"],
  "/guides/open-source-wearable-hardware": ["open-wearables"],
  "/additive-manufacturing": ["3d-printing"],
  "/collections/ai-3d-printing": ["3d-printing"],
  "/research": ["hardware-benchmarks"],
};

/** Cross-link from category, compare and guide pages to the daily Leaders board. */
export function LeadersLink({ from }: { from: string }) {
  const slugs = bySource[from];
  if (!slugs) return null;
  const cats = leaders.categories.filter((c) => slugs.includes(c.slug));
  const day = new Date(leaders.day + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  return (
    <aside className="wrap" data-leaders-link={from} style={{ margin: "24px auto" }}>
      <div style={{ border: "1px solid var(--line)", borderRadius: 16, padding: "16px 20px", background: "linear-gradient(160deg,#f3faf6,#fff 60%,#fff4ec)" }}>
        <small style={{ font: "0.8125rem/1.5 var(--mono)", color: "var(--dim)" }}>Daily leaders, updated {day}</small>
        <p style={{ margin: "6px 0 10px" }}>
          <a href="/leaders" style={{ fontWeight: 600 }}>See the leaders in every hardware category</a>
          {cats.length ? ", including:" : "."}
        </p>
        {cats.length > 0 && (
          <ul style={{ display: "flex", flexWrap: "wrap", gap: 8, listStyle: "none", padding: 0, margin: 0 }}>
            {cats.map((c) => (
              <li key={c.slug}>
                <a href={"/leaders/" + c.slug} style={{ display: "inline-block", border: "1px solid var(--line)", borderRadius: 999, padding: "6px 12px", background: "#fff", textDecoration: "none" }}>
                  {c.name}: {c.leaders[0]?.name}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
