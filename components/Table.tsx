import type { ReactNode } from "react";
const mobileLabels = new Map([
  ["What the model receives", "Input"],
  ["What gets scored", "Scoring criteria"],
]);

export function Table({
  headers,
  rows,
  id = "specifications",
  grouped = false,
  stackOnMobile = false,
  renderCell = (value) => value,
}: {
  headers: string[];
  rows: string[][];
  id?: string;
  grouped?: boolean;
  stackOnMobile?: boolean;
  renderCell?: (value: string) => ReactNode;
}) {
  return (
    <div
      className={grouped ? "tablewrap matrix" : "tablewrap"}
      data-stack-mobile={stackOnMobile || undefined}
      tabIndex={0}
      role="region"
      aria-label={grouped ? "Comparison table" : headers.join(", ")}
    >
      <table id={id}>
        <thead>
          <tr>
            {headers.map((h, i) => (
              <th key={i} scope="col">
                {renderCell(h)}
              </th>
            ))}
          </tr>
        </thead>
        {(grouped ? [rows.slice(0, 3), rows.slice(3)] : [rows]).map(
          (part, n) => (
            <tbody
              key={n}
              id={grouped ? (n ? "specs" : "decision") : undefined}
            >
              {grouped && (
                <tr className="group-label" id={n ? "source-table" : undefined}>
                  <th colSpan={headers.length} scope="rowgroup">
                    {n ? "Specifications and evidence" : "Choosing a workflow"}
                  </th>
                </tr>
              )}
              {part.map((r, i) => (
                <tr key={i}>
                  {r.map((v, j) =>
                    j ? (
                      <td key={j}>
                        <div className="reference-pair">
                          {stackOnMobile && (
                            <span className="cell-label" aria-hidden="true">
                              {renderCell(mobileLabels.get(headers[j]) ?? headers[j])}
                            </span>
                          )}
                          <span>
                            {grouped &&
                              ["MIT", "Best fit", "Start with"].some(
                                (t) => v === t || r[0] === t,
                              ) && (
                                <svg
                                  aria-hidden
                                  className="tick"
                                  viewBox="0 0 16 16"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="1.6"
                                >
                                  <path d="m2 8 4 4 8-9" />
                                </svg>
                              )}
                            {renderCell(v)}
                          </span>
                        </div>
                      </td>
                    ) : (
                      <th key={j} scope="row">
                        {renderCell(v)}
                      </th>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          ),
        )}
      </table>
    </div>
  );
}
