import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";

// Keep credentials inside gh when possible. Only use the approved personal account.
function cli(path) {
  return JSON.parse(
    execFileSync("gh", ["api", "--hostname", "github.com", path], {
      encoding: "utf8",
      timeout: 15000,
      maxBuffer: 8 * 1024 * 1024,
      stdio: ["ignore", "pipe", "ignore"],
    }),
  );
}
export async function githubReader() {
  const token = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
  let auth = false;
  async function read(path) {
    if (auth && !token) return cli(path);
    const r = await fetch("https://api.github.com/" + path, {
      headers: auth ? { Authorization: "Bearer " + token } : {},
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) throw Error("HTTP " + r.status);
    return r.json();
  }
  try {
    auth = true;
    const user = await read("user");
    auth = user.login === "sontakey";
  } catch {
    auth = false;
  }
  console.log(auth ? "Authenticated GitHub reads" : "Anonymous GitHub reads");
  return async (path) => {
    try {
      return await read(path);
    } catch (e) {
      if (!auth) throw e;
      auth = false;
      return read(path);
    }
  };
}
export async function interest(repo, end, read) {
  const path = "repos/" + repo,
    start = end - 48 * 3600000;
  const meta = await read(path);
  assert(meta.private === false && Number.isSafeInteger(meta.stargazers_count));
  const at = new Date().toISOString();
  const stars = new Set();
  let pages = 0,
    limited = true;
  try {
    for (let page = 1; page <= 3; page++) {
      const events = await read(path + "/events?per_page=100&page=" + page);
      assert(Array.isArray(events));
      pages++;
      for (const e of events) {
        const t = Date.parse(e.created_at);
        if (e.id && e.type === "WatchEvent" && t >= start && t <= end)
          stars.add(e.id);
      }
      if (
        !events.length ||
        events.some((e) => Date.parse(e.created_at) < start)
      ) {
        limited = false;
        break;
      }
    }
  } catch {
    limited = true;
  }
  const count = stars.size;
  return {
    total: meta.stargazers_count,
    totalAt: at,
    count,
    pages,
    limited,
    at: new Date().toISOString(),
    url: "https://api.github.com/" + path + "/events?per_page=100&page=1",
    points: [5, 15, 40, 100].filter((n) => count >= n).length,
  };
}
