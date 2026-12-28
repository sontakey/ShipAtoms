"use client";
import { MediaCredit } from "@/components/MediaCredit";
import { cardMedia } from "@/lib/cardMedia";
import { useState, useEffect } from "react";
import { Mark, stage } from "./Signals";
import entries from "@/data/physical-ai.json";
import { SearchField } from "@/components/PageKit";
import { FilterBar, FilterSelect, NoMatches } from "@/components/Filters";
import { SectionHeading } from "@/components/LibraryKit";
const facets = {
  type: "Type",
  difficulty: "Difficulty",
  openness: "Openness",
  hardware: "Hardware",
  license: "License",
};
const keys = Object.keys(facets) as (keyof typeof facets)[];
const options = keys.map((k) =>
  [...new Set(entries.flatMap((x) => x[k]))].sort(),
);
type State = Partial<Record<keyof typeof facets | "q", string>>;
export default function Directory() {
  const [state, set] = useState<State>({});
  useEffect(() => {
    function read() {
      const params = new URLSearchParams(location.search);
      const next: State = { q: params.get("q") || "" };
      keys.forEach((k, i) => {
        const value = params.get(k);
        if (value && options[i].includes(value)) next[k] = value;
      });
      set(next);
    }
    read();
    addEventListener("popstate", read);
    return () => removeEventListener("popstate", read);
  }, []);
  function change(next: State, typing = false) {
    const params = new URLSearchParams(
      Object.entries(next).filter(([, v]) => v),
    );
    history[typing ? "replaceState" : "pushState"](
      history.state,
      "",
      location.pathname + (params.size ? "?" + params : "") + location.hash,
    );
    set(next);
  }
  const terms = state.q?.toLowerCase().trim().split(/\s+/) ?? [];
  const rows = entries.filter(
    (x) =>
      keys.every((k) => !state[k] || [x[k]].flat().includes(state[k]!)) &&
      terms.every((t) =>
        [
          x.name,
          x.type,
          x.summary,
          x.exercise,
          x.source,
          ...x.hardware,
          ...x.openness,
          x.license,
        ]
          .join(" ")
          .toLowerCase()
          .includes(t),
      ),
  );
  return (
    <section id="directory">
      <SectionHeading
        meta={
          <span aria-live="polite">
            {rows.length} of {entries.length}
          </span>
        }
      >
        Physical AI directory
      </SectionHeading>
      <p>
        Beginner means a guided inspection or demo. Intermediate involves setup,
        wiring or code. Advanced covers training or integrating moving systems.
        Hardware tags identify project connections and suggested setups, not
        universal compatibility. Licenses cover repository code unless
        specified. Check design files, weights and data separately before reuse.
      </p>
      <FilterBar label="Find physical AI resources">
        <SearchField
          label="Search physical AI"
          placeholder="Try gripper, camera or ROS"
          value={state.q || ""}
          onChange={(e) => change({ ...state, q: e.target.value }, true)}
        />
        {keys.map((k, i) => (
          <FilterSelect
            key={k}
            label={facets[k]}
            placeholder={"All · " + facets[k]}
            options={options[i]}
            value={state[k] || ""}
            onSelect={(v) => change({ ...state, [k]: v })}
          />
        ))}
        <button className="btn" onClick={() => change({})}>
          Reset
        </button>
      </FilterBar>
      {!rows.length ? (
        <NoMatches reset={() => change({})} />
      ) : (
        <div className="pa-grid">
          {rows.map((x) => (
            <article key={x.href} data-stage={stage(x.type)}>
              {cardMedia(x.href) ? (
                <img
                  className="resource-photo"
                  src={cardMedia(x.href)}
                  alt=""
                  width="300"
                  height="160"
                  loading="lazy"
                />
              ) : (
                <Mark type={x.type} />
              )}
              <MediaCredit href={x.href} src={cardMedia(x.href)} />
              <small>
                {x.type} · {x.difficulty}
              </small>
              <h3>{x.name}</h3>
              <p>{x.summary}</p>
              <div className="pa-foot">
                <strong>{x.hardware.join(" · ")}</strong>
                <br />
                {x.openness.join(" + ")} · {x.license}
                <br />
                <div className="pa-actions">
                  <a
                    href={x.href}
                    className="pa-guide"
                    aria-label={"Open guide for " + x.name}
                  >
                    Open guide <span>→</span>
                  </a>
                  <a href={x.source}>Official source</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
