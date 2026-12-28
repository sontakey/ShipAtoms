export const age = (day, date) =>
  date
    ? Math.max(
        0,
        Math.round(
          (Date.parse(day) - Date.parse(date.slice(0, 10))) / 86400000,
        ),
      )
    : Infinity;
export function comparisons(day, dates) {
  const earlier = dates.filter((d) => d < day).sort();
  const find = (n) => earlier.filter((d) => age(day, d) >= n).at(-1);
  const short = find(7) ?? earlier[0] ?? null;
  const long = find(30);
  return { short, long: long && long !== short ? long : null };
}
export function score(
  day,
  x,
  week,
  month,
  mentions = {},
  adoption = null,
  shortDays = 7,
  longDays = 30,
) {
  const {
    repo,
    name,
    href,
    groups,
    stargazerCount: stars,
    forkCount: forks,
    pushedAt,
    createdAt,
    isArchived,
    latestRelease,
  } = x;
  const released = latestRelease?.publishedAt;
  const push = age(day, pushedAt),
    release = age(day, released),
    idle = Math.min(push, release),
    days = age(day, createdAt);
  const delta = (old) =>
    old ? { stars: stars - old.stars, forks: forks - old.forks } : null;
  const d7 = delta(week),
    d30 = delta(month);
  const rate = (d) => d.stars + 2 * d.forks;
  const baseline = (stars + 2 * forks) / Math.max(30, days);
  const velocity =
    d7 && d30
      ? (0.7 * rate(d7)) / shortDays + (0.3 * rate(d30)) / longDays
      : d7
        ? rate(d7) / shortDays
        : d30
          ? rate(d30) / longDays
          : baseline;
  const buzz = Object.values(mentions).reduce((a, b) => a + b, 0);
  const decay = idle < 180 ? 1 : 0.25 * 2 ** (-(idle - 180) / 90);
  const points =
    30 * 2 ** (-push / 30) +
    20 * 2 ** (-release / 45) +
    Math.min(35, 7 * Math.log2(1 + Math.max(0, velocity))) +
    Math.min(15, 3 * buzz);
  const score = isArchived ? 0 : Math.round(points * decay * 10) / 10;
  const status = isArchived
    ? "archived"
    : idle >= 180
      ? "quiet"
      : x.early || days < 60
        ? "early"
        : idle <= 90
          ? "active"
          : "recent";
  const freshness = isArchived
    ? "Archived"
    : idle >= 180
      ? "Quiet " + Math.floor(idle / 30) + "mo"
      : release <= 30
        ? "Released " + release + "d ago"
        : push <= 30
          ? "Updated " + push + "d ago"
          : idle <= 90
            ? "Active"
            : "Updated " + push + "d ago";
  return {
    repo,
    name,
    href,
    groups,
    stars,
    forks,
    pushedAt,
    createdAt,
    latestRelease,
    mentions,
    adoption,
    status,
    freshness: freshness.replace(/ 0d ago$/, " today"),
    score,
    d7,
    d30,
    velocity: +velocity.toFixed(3),
  };
}
export function summarize(day, rows, old, group, purposes = {}, window = 7) {
  const sorted = [...rows].sort(
    (a, b) => b.score - a.score || a.repo.localeCompare(b.repo),
  );
  const pool = sorted.filter((x) => !["quiet", "archived"].includes(x.status));
  const picks = [];
  function pick(slot, x, reason) {
    if (!x) return;
    const concise = {
      "esp32-space-observatory":
        "Track satellite broadcasts with a receive-only ESP32-C6",
      "ESP32-Bit-Pirate": "Explore hardware protocols from a browser terminal",
      StackChan: "Build a desktop robot around an M5Stack controller",
      omi: "Pair wearable firmware with a companion app",
      "SquachWatch-CYD": "Use an ESP32 display to spot nearby devices",
      phosphor: "Show time and weather on a retro ESP32 desk display",
      bmds: "Try a DOS-like operating system on the ESP32-P4",
      "moto-gps-waveshare":
        "Build a round GPS display for motorcycle handlebars",
      espkvm: "Control a computer remotely with an ESP32-P4",
      microWakeWord: "Train a wake word detector for a microcontroller",
      lerobot: "Train robot arms with shared datasets and control policies",
      LOOPØ: "Explore a simulated wristband for pulse and motion recording",
      Torc: "Study a wristband design for optical and electrical signals",
      "BirdNET-Go": "Identify birds locally with a Raspberry Pi and microphone",
      "KiCAD-MCP-Server": "Let an assistant inspect and edit KiCad projects",
      build123d: "Model precise printable enclosures in Python",
    };
    const summary =
      concise[x.name] ??
      purposes[x.repo]?.split(/(?<=[.!?])\s+/)[0].replace(/[.!]+$/, "");
    picks.push({
      slot,
      href: x.href,
      name: x.name,
      reason: (summary ? summary + ". " : "") + reason,
      adoption: x.adoption,
    });
    pool.splice(pool.indexOf(x), 1);
  }
  const start = pool
    .filter((x) => x.status === "active" && x.forks >= 3)
    .sort(
      (a, b) =>
        b.score +
        5 * Math.log2(b.forks + 1) -
        a.score -
        5 * Math.log2(a.forks + 1),
    )[0];
  if (start)
    pick(
      "Default pick",
      start,
      start.freshness + " · " + start.forks.toLocaleString("en-US") + " forks.",
    );
  const activity = (x) =>
    Math.min(age(day, x.pushedAt), age(day, x.latestRelease?.publishedAt));
  const speed = (x) => x.velocity * 2 ** (-activity(x) / 45);
  const rising = pool
    .filter(
      (x) => activity(x) <= 90 && x.velocity > 0 && (!x.d7 || x.d7.stars > 0),
    )
    .sort((a, b) => Number(!!b.d7) - Number(!!a.d7) || speed(b) - speed(a))[0];
  if (rising)
    pick(
      "Rising fast",
      rising,
      rising.d7
        ? "Gained " +
            rising.d7.stars +
            " stars in " +
            window +
            (window === 1 ? " day." : " days.")
        : rising.stars.toLocaleString("en-US") +
            " stars since " +
            rising.createdAt.slice(0, 10) +
            ".",
    );
  const buzz = (x) => Object.values(x.mentions).reduce((a, b) => a + b, 0);
  const interest = (x) =>
    x.score + Math.min(15, buzz(x) * 3) + (x.status === "early" ? 20 : 0);
  const watch = pool
    .filter(
      (x) =>
        x.status === "early" ||
        age(day, x.createdAt) <= 180 ||
        (age(day, x.createdAt) < 365 && x.forks < 60) ||
        (buzz(x) > 0 && x.forks < 20),
    )
    .sort((a, b) => interest(b) - interest(a))[0];
  if (watch)
    pick(
      "Early / watch",
      watch,
      buzz(watch)
        ? "Mentioned in " +
            buzz(watch) +
            (buzz(watch) === 1
              ? " builder post this week."
              : " builder posts this week.")
        : "Repository created " + watch.createdAt.slice(0, 10) + ".",
    );
  const list = (a, why) =>
    a.slice(0, 3).map((x) => ({ name: x.name, href: x.href, note: why(x) }));
  const change = (x) => x.score - old[x.repo]?.score;
  const known = sorted.filter(
    (x) => old[x.repo] && (!group || old[x.repo].groups.includes(group)),
  );
  return {
    picks,
    changes: {
      "New entries": old.ready
        ? list(
            sorted.filter((x) => !known.includes(x)),
            () => "New to this list",
          )
        : [],
      "Recent releases": list(
        sorted
          .filter((x) => age(day, x.latestRelease?.publishedAt) < 7)
          .sort((a, b) =>
            b.latestRelease.publishedAt.localeCompare(
              a.latestRelease.publishedAt,
            ),
          ),
        (x) => x.latestRelease.tagName,
      ),
      Climbing: list(
        known
          .filter((x) => change(x) > 0.05)
          .sort((a, b) => change(b) - change(a)),
        (x) => "+" + change(x).toFixed(1) + " points",
      ),
      Cooling: list(
        known
          .filter((x) => change(x) < -0.05)
          .sort((a, b) => change(a) - change(b)),
        (x) => change(x).toFixed(1) + " points",
      ),
    },
  };
}
