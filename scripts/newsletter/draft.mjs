import fs from "node:fs";
import { execFileSync } from "node:child_process";
import { mail } from "../../lib/newsletter/mail.mjs";
const read = (file) => JSON.parse(fs.readFileSync(file));
const posts = read("lib/blog/meta.json"),
  projects = read("data/projects.json").sort((a, b) =>
    b.pushed.localeCompare(a.pushed),
  );
const week = new Date();
week.setUTCDate(week.getUTCDate() - ((week.getUTCDay() + 6) % 7));
const slug = "field-notes-" + week.toISOString().slice(0, 10);
const index = Math.floor(week.getTime() / 604800000);
// Prefer this week's edited articles. Static exports may lack Git history.
let recent = [];
try {
  const files = new Set(
    execFileSync(
      "git",
      [
        "log",
        "--since=" + week.toISOString().slice(0, 10) + "T00:00:00Z",
        "--name-only",
        "--pretty=format:",
        "--",
        "lib/blog",
      ],
      { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
    ).split("\n"),
  );
  recent = posts.filter((p) => files.has("lib/blog/" + p.id + ".ts"));
} catch {}
const pool = recent.length ? recent : posts;
const post = pool[index % pool.length],
  project = projects[0],
  repo = projects[1];
const tools = [
  [
    "ESP32 pinout",
    "esp32-pinout",
    "Check pin assignments before routing the board.",
  ],
  [
    "Heat-set insert calculator",
    "heat-set-insert-calculator",
    "Size the boss before printing a test coupon.",
  ],
  [
    "Fabrication estimator",
    "fab-estimator",
    "Compare the cost of a prototype with a short run.",
  ],
];
const [tool, path, note] = tools[index % tools.length];
// Optional seven Chicago calendar days ending on the requested edition.
const roundup = [];
if (process.argv.includes("--daily")) {
  const end =
    process.env.DAILY_END ||
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Chicago",
    }).format(new Date());
  const seen = new Set();
  for (const { date, items } of read("data/daily/editions.json")) {
    const age = (Date.parse(end) - Date.parse(date)) / 86400000;
    if (!(age >= 0 && age < 7)) continue;
    const index = items.findIndex((i) => !seen.has(i.repo));
    if (index < 0) continue;
    const item = items[index];
    seen.add(item.repo);
    roundup.push([
      "DAILY FIVE " + date,
      item.name,
      "/trends/daily/" + date + "#pick-" + (index + 1),
      item.what + " " + item.hack,
    ]);
  }
  if (!roundup.length) throw Error("No daily editions in the requested week");
}
const links = [
  ...roundup,
  ["READ", post.title, "/blog/" + post.slug, post.description],
  [
    "DIRECTORY",
    project.name,
    "/projects/" + project.slug,
    project.category + " / Updated " + project.pushed,
  ],
  [
    "SOURCE",
    repo.repo,
    repo.url,
    "Explore the repository and check its license before adapting the design.",
  ],
  ["BENCH TOOL", tool, "/tools/" + path, note],
].map(([label, title, path, detail]) => {
  const url = new URL(path, "https://shipatoms.com");
  url.search = new URLSearchParams({
    utm_source: "shipatoms",
    utm_medium: "email",
    utm_campaign: slug,
    utm_content: label.toLowerCase().replace(" ", "-"),
  });
  return [label, title, url.href, detail];
});
const issue = mail(
  "Field Notes / " + post.title,
  "A build to study and a tool to try this week.",
  "What would you test before ordering ten boards? Pick one risky detail, like the clearance around an ESP32 antenna, and check it on the bench first.",
  links,
  "{{{RESEND_UNSUBSCRIBE_URL}}}",
);
fs.mkdirSync(".newsletter-issues", { recursive: true });
fs.writeFileSync(
  ".newsletter-issues/draft.json",
  JSON.stringify({ slug, ...issue }, null, 2),
);
fs.writeFileSync(".newsletter-issues/draft.html", issue.html);
console.log("Drafted", slug);
