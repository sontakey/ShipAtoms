"use client";
import { cardMedia } from "@/lib/cardMedia";
import { useEffect, useState } from "react";
import { FilterBar, FilterSelect } from "@/components/Filters";
import { SearchField } from "@/components/PageKit";
import { Panel } from "@/components/LibraryKit";
import ShareBar from "@/components/ShareBar";
type Plan = {
  goal: string;
  bench: string;
  code: string;
  test: string;
  board: string;
  href: string;
  specs: string;
  warning: string;
  refs: { name: string; href: string; license: string }[];
};
const levels = ["Beginner", "Intermediate", "Builder"],
  focuses = ["ESP32", "Robotics", "AI-PCB-CAD", "Display"];
const patterns = [
  /voice|audio|assistant|speech|screen|display|amoled|speaker|microphone/gi,
  /monitor|wi-?fi|sensor|weather|environment|temp|humidity|esp32|portable/gi,
  /walk|gait|biped|robot|duck|leg/gi,
  /kicad|pcb|schematic|cad|routing|layout|eda\b/gi,
  /lora|off.grid|mesh|radio|communicat/gi,
  /companion|stack.?chan|pet|avatar/gi,
];
const base = "https://shipatoms.com";
export default function Builder({ plans }: { plans: Plan[] }) {
  const [state, set] = useState({ q: "", level: levels[0], focus: "" });
  useEffect(() => {
    function restore() {
      const p = new URLSearchParams(location.search),
        select = (k: string, a: string[]) =>
          a.find((x) => x.toLowerCase() === p.get(k)?.toLowerCase());
      set({
        q: (p.get("q") || "").slice(0, 180),
        level: select("level", levels) || levels[0],
        focus: select("focus", focuses) || "",
      });
    }
    restore();
    addEventListener("popstate", restore);
    return () => removeEventListener("popstate", restore);
  }, []);
  function update(change: Partial<typeof state>) {
    const next = { ...state, ...change };
    set(next);
    history[
      Object.keys(change).length === 1 && "q" in change
        ? "replaceState"
        : "pushState"
    ](history.state, "", "?" + new URLSearchParams(next) + location.hash);
  }
  const { q, level, focus } = state;
  const scores = patterns.map(
    (r, i) =>
      (new Set(q.toLowerCase().match(r)).size || 0) +
      ([[0, 1, 3, 4, 5], [2, 5], [3], [0, 5, 4]][
        focuses.indexOf(focus)
      ]?.includes(i)
        ? 10
        : 0),
  );
  const best = scores.indexOf(Math.max(...scores)),
    p = plans[best],
    title = p.goal + " | ShipAtoms Blueprint",
    url = base + "/blueprint?" + new URLSearchParams(state);
  const prep = [
    "Follow the stock example first and change one variable at a time.",
    "Record a serial log and keep a known-good firmware image.",
    "Pin the toolchain and revision. Define pass limits for current and boot time.",
  ][levels.indexOf(level)];
  const steps = [
    ["Bench & board", p.bench + " " + prep, "/pinouts", "Check pinouts"],
    ["Firmware & code", p.code, "/build-packs", "Browse build packs"],
    [
      "Enclosure / PCB",
      "Use " +
        p.specs.split(" · ").at(-1) +
        " as a starting envelope. Check connector access, keepouts and mounting holes against the revision drawing. " +
        p.warning,
      "/guides/prompt-to-pcb",
      "Review PCB handoff",
    ],
    [
      "Bench checks",
      p.test + " Repeat after a cold boot.",
      "/build-planner",
      "Save a bench checklist",
    ],
  ];
  const lesson =
    best === 2
      ? "/lessons/microduck"
      : best === 5 || best === 0
        ? "/lessons/stackchan"
        : "/lessons";
  const md = [
    "# " + p.goal,
    level + (focus ? " / " + focus : ""),
    "[" + p.board + "](" + base + p.href + ") · " + p.specs,
    ...p.refs.map(
      (r) => "[" + r.name + "](" + base + r.href + ") · " + r.license,
    ),
    ...steps.map(
      ([name, body, path, label], i) =>
        "## " +
        (i + 1) +
        ". " +
        name +
        "\n" +
        body +
        " [" +
        label +
        "](" +
        base +
        path +
        ")",
    ),
    "[Interactive lessons](" + base + lesson + ")",
    "[Open blueprint](" + url + ")",
  ].join("\n\n");
  return (
    <>
      <FilterBar
        label="Build constraints"
        reset={() => update({ q: "", level: levels[0], focus: "" })}
        term={q}
        clearSearch={() => update({ q: "" })}
        search={
          <SearchField
            label="Describe your hardware idea"
            placeholder="Search"
            maxLength={180}
            value={q}
            onChange={(e) => update({ q: e.target.value })}
          />
        }
      >
        <FilterSelect
          label="Skill level"
          options={levels}
          value={level}
          onSelect={(level) => update({ level })}
        />
        <FilterSelect
          label="Focus"
          options={focuses}
          placeholder="Any focus"
          value={focus}
          onSelect={(focus) => update({ focus })}
        />
        <FilterSelect
          placeholder="Choose a preset"
          label="Goal presets"
          options={plans.map((x) => x.goal)}
          value={plans.some((plan) => plan.goal === q) ? q : ""}
          onSelect={(q) => update({ q, focus: "" })}
        />
      </FilterBar>
      <p className="plan-note">
        Focus overrides keywords. Links include your text.
      </p>
      <div id="plan">
        <small>
          {!Math.max(...scores)
            ? q
              ? "No keyword match. Example plan"
              : "Example plan"
            : "Closest catalog plan"}{" "}
          / {level}
        </small>
        <Panel
          title={p.goal}
          art={best === 2 ? "featured-robots" : "featured-hero"}
        >
          <p>
            <a className="plan-board" href={p.href}>
              <img className="resource-photo" src={cardMedia(p.href)} width="320" height="160" loading="lazy" alt="" />
              {p.board.replace(/-(?=\d+\.\d+$)/, "‑")}
            </a>
            <span className="plan-specs">{p.specs}</span>
          </p>
          {p.refs.map((r) => (
            <p key={r.href}>
              <a href={r.href}>{r.name}</a> · {r.license}
            </p>
          ))}
          {best === 3 && (
            <p>
              <a href="/compare/ai-schematic-generators">
                Compare schematic tools and verification steps
              </a>
            </p>
          )}
          <p>
            <a href={lesson}>Practice with interactive hardware lessons</a>
          </p>
          <ShareBar title={title} spec={md} url={url} />
        </Panel>
      </div>
      <div className="planSteps">
        {steps.map(([name, body, path, label], i) => (
          <Panel
            key={name}
            art={
              [
                "featured-projects",
                "featured-blog",
                "featured-software",
                "featured-robots",
              ][i]
            }
            title={i + 1 + ". " + name}
          >
            <p>{body}</p>
            <p>
              <a href={path}>{label}</a>
            </p>
          </Panel>
        ))}
      </div>
    </>
  );
}
