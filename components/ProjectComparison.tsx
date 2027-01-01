import { useState, useEffect } from "react";

type Facts = {
  chips: string;
  license: string;
  requirements?: string;
  url: string;
};
export default function ProjectComparison({
  rows,
}: {
  rows: { href: string; name: string }[];
}) {
  const [facts, set] = useState<Record<string, Facts>>();
  const [narrow, setNarrow] = useState(false);
  useEffect(() => {
    const screen = matchMedia("(max-width: 600px)");
    const sync = () => setNarrow(screen.matches);
    sync();
    screen.addEventListener("change", sync);
    return () => screen.removeEventListener("change", sync);
  }, []);
  const [failed, fail] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/project-comparison", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, []);
  if (!facts)
    return (
      <p role="status">
        {failed
          ? "Comparison unavailable. Close and reopen to retry."
          : "Loading comparison…"}
      </p>
    );
  const fields = {
    chips: "Chip",
    license: "License",
    requirements: "Prerequisites",
    url: "Source",
  };
  const keys = Object.keys(fields) as (keyof Facts)[];
  function value(row: (typeof rows)[number], field: keyof Facts) {
    const text = facts?.[row.href]?.[field];
    if (!text) return "Undocumented";
    return field === "url" ? (
      <a href={text} aria-label={"Original project for " + row.name}>
        Original project
      </a>
    ) : (
      text
    );
  }
  return (
    <div
      className="bench-compare"
      role="region"
      aria-label="Project comparison"
    >
      {narrow && rows.length === 3 ? (
        rows.map((row) => (
          <section key={row.href}>
            <h3>
              <a href={row.href}>{row.name}</a>
            </h3>
            <dl>
              {keys.map((k) => (
                <div key={k}>
                  <dt>{fields[k]}</dt>
                  <dd>{value(row, k)}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))
      ) : (
        <table>
          <colgroup>
            {rows.map((row) => (
              <col key={row.href} style={{ width: 100 / rows.length + "%" }} />
            ))}
          </colgroup>
          <thead>
            <tr>
              {rows.map((row) => (
                <th key={row.href} scope="col">
                  <a href={row.href}>{row.name}</a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {keys.map((k) => (
              <tr key={k}>
                {rows.map((row) => (
                  <td key={row.href}>
                    <small>{fields[k]}</small>
                    {value(row, k)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
