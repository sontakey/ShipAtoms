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
  return (
    <>
      <p className="compare-hint">
        Scroll sideways to see all selected projects.
      </p>
      <div
        className="bench-compare"
        role="region"
        aria-label="Project comparison"
        tabIndex={0}
      >
        <table>
          <thead>
            <tr>
              {rows.map((r) => (
                <th scope="col" key={r.href}>
                  <a href={r.href}>{r.name}</a>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {(["chips", "license", "requirements", "url"] as const).map(
              (field) => (
                <tr key={field}>
                  {rows.map(({ href, name }) => {
                    const value = facts[href]?.[field];
                    return (
                      <td key={href}>
                        <small>
                          {
                            {
                              chips: "Chip",
                              license: "License",
                              requirements: "Prerequisites",
                              url: "Source",
                            }[field]
                          }
                        </small>
                        {!value ? (
                          "Undocumented"
                        ) : field === "url" ? (
                          <a
                            aria-label={"Original project for " + name}
                            href={value}
                          >
                            Original project
                          </a>
                        ) : (
                          value
                        )}
                      </td>
                    );
                  })}
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
