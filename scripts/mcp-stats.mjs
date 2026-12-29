import { createInterface } from "node:readline";
import { pathToFileURL } from "node:url";
import { cleanQuery } from "../lib/mcp-log.mjs";

function counters() {
  return { calls: 0, results: 0, empty: 0, invalid: 0 };
}
function parse(value) {
  if (typeof value !== "string") return value;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}
// Request exports may repeat the first message in their top-level preview.
async function* events(lines) {
  for await (const line of lines) {
    const envelope = parse(line);
    const record = envelope?.type === "log" ? envelope.data : envelope;
    if (Array.isArray(record?.logs) && record.logs.length) {
      for (const entry of record.logs) yield parse(entry?.message ?? entry);
    } else yield parse(record?.message ?? record);
  }
}
export async function summarize(lines) {
  const total = counters(),
    byTool = Object.create(null),
    misses = new Map();
  for await (const row of events(lines)) {
    if (
      row?.event !== "shipatoms.mcp" ||
      !/^[a-z_]{1,48}$/.test(row.tool) ||
      !Number.isSafeInteger(row.count) ||
      row.count < 0
    )
      continue;
    for (const stats of [total, (byTool[row.tool] ??= counters())]) {
      stats.calls++;
      stats.results += row.count;
      if (row.invalid) stats.invalid++;
      else if (row.count === 0) stats.empty++;
    }
    if (!row.invalid && row.count === 0) {
      const query = cleanQuery(row);
      if (query) misses.set(query, (misses.get(query) ?? 0) + 1);
    }
  }
  return {
    ...total,
    emptyRate: total.empty / Math.max(1, total.calls - total.invalid),
    byTool,
    topMisses: [...misses]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 25)
      .map(([query, calls]) => ({ query, calls })),
  };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  summarize(createInterface({ input: process.stdin })).then((summary) =>
    console.log(JSON.stringify(summary, null, 2)),
  );
