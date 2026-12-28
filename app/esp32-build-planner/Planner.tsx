"use client";
import { ActionButton } from "@/components/ShellKit";
import { PageHero } from "@/components/PageKit";
import { useEffect, useState } from "react";
import { plans, curated } from "@/lib/planner/examples";
import { source, type Plan } from "@/lib/planner/plan";
import { Arrow } from "@/components/Arrow";
import { recordEvent } from "@/components/Events";
import Device from "./Device";

export default function Planner() {
  const [plan, select] = useState<Plan | null>(plans[0]);
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const q = new URLSearchParams(location.search).get("repo");
    if (q) {
      select(curated(q) ?? null);
      setInput(q.slice(0, 200));
    }
  }, []);
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    select(null);
    try {
      const response = await fetch("/api/build-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo: input }),
      });
      const data = await response.json();
      if (!response.ok)
        setError(data.error || "Unable to inspect this project.");
      else {
        select(data);
        recordEvent("tool_used", { action: "import" });
      }
    } catch {
      setError("Could not load the plan. Check your connection and retry.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <div className="bp-intro">
        <div>
          <PageHero art="devices" summary={<>Choose a reviewed project or check a public GitHub repository.</>}>ESP32 build planner</PageHero>
        </div>
        <form onSubmit={submit}>
          <label htmlFor="repo">Import from GitHub</label>
          <div>
            <input
              id="repo"
              placeholder="owner/repo or URL"
              required
              maxLength={200}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={busy}
              autoComplete="off"
              spellCheck="false"
              autoCapitalize="none"
            />
            <ActionButton type="submit" disabled={busy}>
              {busy ? "Checking…" : "Import"} <Arrow />
            </ActionButton>
          </div>
        </form>
      </div>
      <div className="bp-picker">
        {plans.map((p, i) => (
          <button
            key={p.repo}
            type="button"
            disabled={busy}
            aria-pressed={plan?.repo === p.repo}
            onClick={() => {
              if (plan?.repo !== p.repo)
                recordEvent("tool_used", { action: "example" });
              select(p);
              setError("");
              setInput("");
            }}
          >
            <Device index={i} />
            <span>
              <strong>{p.title}</strong>
              <small>
                {
                  [
                    "ESPHome / TFT",
                    "Weather / EPD",
                    "Clock / RGB",
                    "PCB / LED",
                  ][i]
                }
              </small>
            </span>
            <i aria-hidden="true" />
          </button>
        ))}
      </div>
      <div role="status" className="bp-status">
        {busy
          ? "Reading the latest GitHub revision…"
          : error || (!plan ? "Select Import to inspect this project." : "")}
      </div>
      {plan && <Report key={plan.commit} plan={plan} />}
    </>
  );
}

function Report({ plan: p }: { plan: Plan }) {
  const [failed, setFailed] = useState(false);
  async function download() {
    try {
      const { buildPackage } = await import("@/lib/planner/package");
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([new Uint8Array(buildPackage(p))], {
          type: "application/zip",
        }),
      );
      link.download =
        "shipatoms-" +
        p.repo.split("/")[1] +
        "-" +
        p.commit.slice(0, 8) +
        ".zip";
      link.click();
      recordEvent("tool_used", { action: "download" });
      setTimeout(() => URL.revokeObjectURL(link.href), 30000);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  }
  return (
    <article>
      <div className="bp-summary">
        <div aria-live="polite">
          <span className="eyebrow">
            {p.reviewed ? "Reviewed example" : "Imported project"} /{" "}
            {p.platform}
          </span>
          <h2>{p.title}</h2>
          <p>{p.variant}</p>
          <a href={p.url} className="mono">
            {p.repo} <span>@ {p.commit.slice(0, 8)}</span> <Arrow />
          </a>
        </div>
        <div className="bp-download">
          <ActionButton primary onClick={download}>
            Download build package{" "}
            <svg
              width="18"
              height="18"
              viewBox="0 0 18 18"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M9 1v11m-5-5 5 5 5-5M2 12v4h14v-4" />
            </svg>
          </ActionButton>
          <small>
            {failed
              ? "Download failed. Please retry."
              : "ZIP / Plan, CSVs & source links"}
          </small>
        </div>
      </div>
      <div className="bp-columns">
        <div>
          <section>
            <h3>
              {p.reviewed ? "Parts list" : "Candidate parts"}{" "}
              <span>{p.parts.length || "Unknown"}</span>
            </h3>
            <p>
              {p.reviewed
                ? "Source checked for one device. Confirm quantities for your build."
                : p.parts.length
                  ? "Check candidate rows against the original table."
                  : "No parts table extracted. Check the project documentation for hardware requirements."}{" "}
              Prices and stock are unknown.{" "}
              {p.hardwareGuide && (
                <a href={source(p, p.hardwareGuide.path, p.hardwareGuide.line)}>
                  Review hardware notes <Arrow />
                </a>
              )}
            </p>
            {!!p.parts.length && (
              <table>
                <thead>
                  <tr>
                    <th>Component</th>
                    <th>Qty</th>
                    <th>Evidence</th>
                  </tr>
                </thead>
                <tbody>
                  {p.parts.map((part, i) => (
                    <tr key={i}>
                      <td>{part.name}</td>
                      <td>{part.quantity ?? "Unknown"}</td>
                      <td>
                        <a
                          href={source(p, part.source, part.lines)}
                          aria-label={
                            "L" +
                            part.lines.split("-")[0] +
                            " source for " +
                            part.name
                          }
                        >
                          L{part.lines.split("-")[0]} <Arrow />
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
          <section>
            <h3>
              Project files{" "}
              <span>
                {p.files.length}
                {p.inventory.matched > p.files.length &&
                  " of " + p.inventory.matched}
              </span>
            </h3>
            <p>
              {p.inventory.partialTree
                ? "Partial scan. Review the pinned repository for additional project files."
                : p.files.length
                  ? "Pinned links for this revision. File presence alone cannot establish build quality."
                  : "No recognized files found. Check the pinned repository."}
            </p>
            {p.files.map((f) => (
              <a className="bp-file" key={f.path} href={source(p, f.path)}>
                <small>{f.kind}</small>
                <span>{f.path}</span>
                <Arrow />
              </a>
            ))}
          </section>
        </div>
        <aside>
          <section>
            <h3>Build readiness</h3>
            <dl>
              {[
                ["Parts", p.verification.parts],
                ["Files", p.verification.files],
                ["Electrical rules (ERC)", p.verification.electricalRules],
                ["Design rules (DRC)", p.verification.designRules],
                ["Manufacturing", p.verification.manufacturing],
                ["Physical build", p.verification.physicalBuild],
              ].map(([label, status]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{status}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section>
            <h3>License</h3>
            <a href={source(p, p.license.path)}>
              {p.license.name} <Arrow />
            </a>
            <p>
              {p.license.credit}. {p.license.notes}
            </p>
          </section>
          <section>
            <h3>
              Open items <span>{p.missing.length}</span>
            </h3>
            <ul>
              {p.missing.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </article>
  );
}
