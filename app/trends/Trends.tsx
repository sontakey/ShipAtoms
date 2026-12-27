"use client";
import { Scene } from "@/components/Scene";
import { useState } from "react";
import data from "@/data/trends.json";
export default function Trends() {
  const [track, set] = useState(0);
  return (
    <>
      <div className="box">
        <small>
          SNAPSHOT / {data.snapshot} / {data.items.length} SOURCES
        </small>
        <div className="controls">
          {["All tracks", ...data.tracks].map((t, i) => (
            <button key={t} aria-pressed={track === i} onClick={() => set(i)}>
              {t}
            </button>
          ))}
        </div>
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
                <article className="entry" key={x.url}>
                  <Scene variant="backdrop" art="trends" />
                  <small>{x.stars ? "#" + (j + 1) : "HW"}</small>
                  <div>
                    <h3>
                      <a href={x.url}>{x.name}</a>
                    </h3>
                    <p>{x.description}</p>
                    {x.projectSlug && (
                      <a href={"/projects/" + x.projectSlug}>Project guide</a>
                    )}
                  </div>
                  <div className="stats">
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
                  </div>
                </article>
              ))}
          </section>
        ),
      )}
    </>
  );
}
