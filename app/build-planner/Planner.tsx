"use client";
import { ActionLink, ActionButton } from "@/components/ShellKit";
import { useEffect, useState } from "react";
import { platforms } from "@/lib/platforms";
import { builds, reviewedBuild } from "@/lib/planner/platform-builds";
type Option = {
  families: string[];
  slug: string;
  name: string;
  url: string;
  license: string;
  check: string;
};
export default function Planner({ options }: { options: Option[] }) {
  const [slug, pick] = useState(builds[0].slug),
    [family, setFamily] = useState("waveshare"),
    [board, choose] = useState(builds[0].board),
    [done, mark] = useState<number[]>([]),
    [copied, setCopied] = useState(false);
  const project = options.find((p) => p.slug === slug)!;
  const platform = platforms.find((x) => x.slug === family)!;
  const [, spec, docs] = platform.boards.find((b) => b[0] === board)!;
  const example = reviewedBuild(slug, board);
  function defaultProject(id: string) {
    const reviewed = builds.find((b) =>
      platforms
        .find((x) => x.slug === id)
        ?.boards.some(([name]) => name === b.board),
    );
    return (
      options.find((p) => p.slug === reviewed?.slug) ||
      options.find((p) => p.families.includes(id))!
    );
  }
  function select(p: Option, id = p.families[0], requested?: string | null) {
    const target = platforms.find((x) => x.slug === id)!;
    const model = requested || builds.find((b) => b.slug === p.slug)?.board;
    setFamily(id);
    pick(p.slug);
    choose(
      target.boards.find(([n]) => n === model)?.[0] || target.boards[0][0],
    );
    mark([]);
    setCopied(false);
  }
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const id = platforms.find((x) => x.slug === q.get("platform"))?.slug;
    const p = options.find((p) => p.slug === q.get("project"));
    if (p)
      select(
        p,
        id && p.families.includes(id) ? id : p.families[0],
        q.get("board"),
      );
    else if (id) select(defaultProject(id), id);
  }, [options]);
  const status = example
    ? "Documentation reviewed · No physical test"
    : "Unverified pairing · Confirm board support before building";
  const steps = example
    ? [
        "Match the exact hardware revision to the guide and back up existing files.",
        ...example.setup,
        ...example.verify,
      ]
    : [
        "Find explicit support for this board in the pinned project. Stop if absent.",
        "Compare supply voltage, current budget and pin assignments against the schematic.",
        "Confirm the toolchain and define a minimal test before connecting peripherals.",
      ];
  const share =
    "/build-planner?" +
    new URLSearchParams({ platform: family, project: slug, board });
  const plan = [
    example?.title || "Compatibility review",
    platform.name + " / " + board,
    spec,
    docs,
    project.name,
    project.url,
    project.license,
    status,
    example?.guide,
    project.check,
    ...(example
      ? [
          "",
          "Parts",
          ...example.parts,
          "",
          "Connections",
          ...example.connections,
          "",
          "Toolchain",
          example.tools,
        ]
      : []),
    "",
    "Bench checklist",
    ...steps.map((s, i) => (done.includes(i) ? "[x] " : "[ ] ") + s),
    "",
    "https://shipatoms.com" + share,
  ]
    .filter((x) => x !== undefined)
    .join("\n");
  return (
    <>
      <div className="pf-grid">
        <div className="pf-box">
          <h2 className="plan-step">01 / Hardware</h2>
          <label>
            Platform
            <select
              value={platform.slug}
              onChange={(e) =>
                select(defaultProject(e.target.value), e.target.value)
              }
            >
              {platforms.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <label>
            Board
            <select
              value={board}
              onChange={(e) => {
                choose(e.target.value);
                mark([]);
                setCopied(false);
              }}
            >
              {platform.boards.map(([n]) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <p>{spec}</p>
          <a href={docs}>Board documentation →</a>
          <label>
            Project
            <select
              value={slug}
              onChange={(e) => {
                pick(e.target.value);
                mark([]);
                setCopied(false);
              }}
            >
              {options
                .filter((p) => p.families.includes(platform.slug))
                .map((p) => (
                  <option key={p.slug} value={p.slug}>
                    {p.name}
                  </option>
                ))}
            </select>
          </label>
          <a href={"/projects/" + slug}>Project notes</a> ·{" "}
          <a href={project.url}>Source revision</a>
          <p>{project.license}</p>
        </div>
        <div className="pf-box" aria-live="polite">
          <h2 className="plan-step">
            02 / {example?.title || "Compatibility check"}
          </h2>
          <p>
            <strong>{status}</strong>
          </p>
          {example ? (
            <>
              <h3>Parts</h3>
              <ul className="list-disc pl-5">
                {example.parts.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <h3>Connections</h3>
              {example.connections.map((x) => (
                <p key={x}>{x}</p>
              ))}
              <h3>Toolchain</h3>
              <p>{example.tools}</p>
              {example.guide && <a href={example.guide}>Example guide →</a>}
            </>
          ) : (
            <>
              <p>Project reference only · {project.check}</p>
              <p>
                A shared platform can include different chips, displays and
                connectors. No wiring or firmware is recommended for this
                combination.
              </p>
            </>
          )}
        </div>
        <div className="pf-box">
          <h2 className="plan-step">
            03 / Bench checklist · {done.length}/{steps.length}
          </h2>
          {steps.map((s, i) => (
            <div key={s}>
              {i === 0 && <h3>{example ? "Setup" : "Open questions"}</h3>}
              {example && i === 1 + example.setup.length && <h3>Verify</h3>}
              <label>
                <input
                  type="checkbox"
                  checked={done.includes(i)}
                  onChange={(e) =>
                    mark(
                      e.target.checked
                        ? [...done, i]
                        : done.filter((n) => n !== i),
                    )
                  }
                />
                {s}
              </label>
            </div>
          ))}
          <ActionLink
            download={slug + "-plan.txt"}
            href={"data:text/plain;charset=utf-8," + encodeURIComponent(plan)}
          >
            Save checklist ↓
          </ActionLink>
          <p>
            <a href={share}>Plan link</a> ·{" "}
            <button
              className="underline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(
                    new URL(share, location.origin).href,
                  );
                  setCopied(true);
                } catch {
                  window.prompt(
                    "Copy plan link",
                    new URL(share, location.origin).href,
                  );
                }
              }}
            >
              {copied ? "Copied" : "Copy link"}
            </button>
          </p>
          <p>
            Links reopen the pairing. Save the checklist to keep your progress
            and source revision.
          </p>
        </div>
      </div>
      <h2>Reviewed examples</h2>
      <p>
        Each pairing comes from manufacturer documentation. The suggested bench
        checks still need a physical test.
      </p>
      <div className="pf-grid">
        {builds.map((b) => (
          <div key={b.slug} className="pf-box">
            <h3>{b.title}</h3>
            <p>
              <a href={"/projects/" + b.slug}>{b.board}</a>
            </p>
            <p>{b.verify[0]}</p>
            <ActionButton
              onClick={() => {
                select(options.find((p) => p.slug === b.slug)!);
                document
                  .querySelector<HTMLSelectElement>(".pf-box select")
                  ?.focus();
              }}
            >
              Load {b.title}
            </ActionButton>
          </div>
        ))}
      </div>
    </>
  );
}
