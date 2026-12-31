"use client";
import { Download } from "@/components/Download";
import { FilterChips } from "@/components/Filters";
import { SectionHeading } from "@/components/LibraryKit";
import { useState, useEffect } from "react";
import { Copy } from "@/components/Copy";
const endpoint = "https://shipatoms.com/api/mcp";
const setups = [
  ["Claude Code", "claude mcp add --transport http shipatoms " + endpoint],
  [
    "Cursor",
    JSON.stringify({ mcpServers: { shipatoms: { url: endpoint } } }, null, 2),
  ],
  ["Codex", "codex mcp add shipatoms --url " + endpoint],
  ["Generic HTTP", JSON.stringify({ type: "http", url: endpoint }, null, 2)],
];
const initial = "espressif-esp32-s3-devkitc-1-n8r8";
const examples: Record<string, object> = {
  search_projects: { checkedOnly: true },
  get_project_context: { slug: "m5stack--stackchan" },
  search_hardware: { query: "ESP32-S3", limit: 3 },
  get_hardware_spec: { slug: initial },
  get_board_pinout: { slug: initial },
  search_software: { board: initial, limit: 3 },
  get_ai_hardware_trends: { track: 1 },
  get_board_context: { slug: initial },
};
export default function Agents({
  products,
}: {
  products: { name: string; brand: string; slug: string }[];
}) {
  const [client, setClient] = useState(0),
    [slug, setSlug] = useState(initial),
    [md, setMd] = useState(""),
    [tool, setTool] = useState("search_hardware"),
    [args, setArgs] = useState(
      JSON.stringify(examples.search_hardware, null, 2),
    ),
    [result, setResult] = useState(""),
    [busy, setBusy] = useState(false);
  const url = "/api/context/" + slug;
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.text();
      })
      .then((t) => {
        if (!controller.signal.aborted) setMd(t);
      })
      .catch(() => {
        if (!controller.signal.aborted) setMd("Preview unavailable");
      });
    return () => controller.abort();
  }, [url]);
  async function run() {
    setBusy(true);
    try {
      const response = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json, text/event-stream",
        },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "tools/call",
          params: { name: tool, arguments: JSON.parse(args) },
        }),
      });
      const data = await response.json();
      const text = data.result?.content[0].text;
      setResult(
        text?.startsWith("#")
          ? text
          : JSON.stringify(
              text && !data.result.isError ? JSON.parse(text) : data,
              null,
              2,
            ),
      );
    } catch {
      setResult("Check your JSON and network connection.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="box">
        <small>01 / CONNECT · READ ONLY · NO KEY</small>
        <FilterChips label="Choose your client" options={setups.map(([name])=>name)} value={setups[client][0]} onSelect={name=>setClient(setups.findIndex(([key])=>key===name))}/>
        <p>
          {
            [
              "Run in your project terminal.",
              "Add to .cursor/mcp.json. Merge with existing servers.",
              "Run in your project terminal.",
              "Choose Streamable HTTP and enter this URL. Configuration keys depend on the client.",
            ][client]
          }
        </p>
        <pre>{setups[client][1]}</pre>
        <Copy value={setups[client][1]} label="Copy setup" />
      </div>
      <div className="split">
        <section>
          <SectionHeading>Tool playground</SectionHeading>
          <div className="box">
            <small>02 / POST /api/mcp</small>
            <p>
              Results include a dated source and a citation link. We count calls
              and results by tool. For searches with no matches, we also log
              selected hardware terms and part numbers. Keep secrets out of queries.{" "}
              <a href="/privacy#mcp">Read the privacy policy</a>.
            </p>
            <div className="controls">
              <select
                aria-label="Tool"
                value={tool}
                disabled={busy}
                onChange={(e) => {
                  setTool(e.target.value);
                  setArgs(JSON.stringify(examples[e.target.value], null, 2));
                  setResult("");
                }}
              >
                {Object.keys(examples).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
              <button className="primaryAction" onClick={run} disabled={busy}>
                {busy ? "Running" : "Run tool"}
              </button>
            </div>
            <label>
              Arguments in JSON
              <textarea
                rows={5}
                value={args}
                onChange={(e) => setArgs(e.target.value)}
              />
            </label>
            <a href="/api/mcp">View all input schemas</a>
            {result && <pre aria-live="polite">{result}</pre>}
          </div>
        </section>
        <section>
          <SectionHeading>Board context pack</SectionHeading>
          <div className="box">
            <small>03 / AGENTS.md · {products.length} PRODUCTS</small>
            <div className="controls">
              <select
                aria-label="Product"
                value={slug}
                onChange={(e) => {
                  setMd("");
                  setSlug(e.target.value);
                }}
              >
                {products.map((x) => (
                  <option value={x.slug} key={x.slug}>
                    {x.brand} / {x.name}
                  </option>
                ))}
              </select>
              <Copy url={url} label="Copy Markdown" />
              <Download url={url} filename={slug + "-AGENTS.md"}>
                Download .md
              </Download>
            </div>
            <p>
              Review the pin assignments, then merge this into AGENTS.md or
              .cursorrules.
            </p>
            <pre style={{ height: 430 }}>{md || "Loading board…"}</pre>
          </div>
        </section>
      </div>
    </>
  );
}
