"use client";
import { useBrowseState } from "@/components/useBrowseState";
import { FilterChips } from "@/components/Filters";
import { TrendRow } from "./TrendRow";
import data from "@/data/trends.json";
export default function Trends() {
  const [{ track: name }, change] = useBrowseState({ track: "All tracks" });
  const track = data.tracks.indexOf(name) + 1;
  return (
    <>
      <div className="box">
        <small>
          SNAPSHOT / {data.snapshot} / {data.items.length} SOURCES
        </small>
        <FilterChips
          label="Filter by track"
          options={["All tracks", ...data.tracks]}
          value={data.tracks[track - 1] || "All tracks"}
          onSelect={(track) => change({ track })}
        />
        <p>
          Repositories rank by GitHub stars within each track on the snapshot
          date. Last push shows activity. Publication alone does not establish
          shipment. The hardware list excludes prototypes and has no performance
          ranking.
        </p>
      </div>
      {data.tracks.map((t, i) =>
        track && track !== i + 1 ? null : (
          <section key={t}>
            <h2>
              <small>0{i + 1} / </small>
              {t}
            </h2>
            {data.items
              .filter((x) => x.track === i + 1)
              .map((x, j) => (
                <TrendRow
                  key={x.url}
                  rank={x.stars ? "#" + (j + 1) : "HW"}
                  title={x.name}
                  href={x.url}
                  stats={
                    <>
                      <strong>
                        {x.stars
                          ? x.stars.toLocaleString("en-US") + " stars"
                          : x.status}
                      </strong>
                      {x.stars && (
                        <>
                          {x.license || "License unverified"}
                          <br />
                          Pushed {x.pushed}
                          {"checked" in x &&
                            typeof x.checked === "string" &&
                            x.checked !== data.snapshot && (
                              <>
                                <br />
                                Checked {x.checked}
                              </>
                            )}
                          <br />
                          {x.status}
                        </>
                      )}
                    </>
                  }
                >
                  <p>{x.description}</p>
                  {x.projectSlug && (
                    <a href={"/projects/" + x.projectSlug}>Project guide</a>
                  )}
                </TrendRow>
              ))}
          </section>
        ),
      )}
    </>
  );
}
