export function Table({
  headers,
  rows,
  id = "specifications",
  grouped = false,
}: {
  headers: string[];
  rows: string[][];
  id?: string;
  grouped?: boolean;
}) {
  return (
    <div
      className={grouped ? "tablewrap matrix" : "tablewrap"}
      tabIndex={grouped ? 0 : undefined}
      role={grouped ? "region" : undefined}
      aria-label={grouped ? "Comparison table" : undefined}
    >
      <table id={id}>
        <thead>
          <tr>
            {headers.map((h) => (
              <th key={h} scope="col">
                {h}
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
                        {v}
                      </td>
                    ) : (
                      <th key={j} scope="row">
                        {v}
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
