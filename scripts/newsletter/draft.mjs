import { weekly } from "../daily-rank.mjs";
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
  for (const { date, item, index } of weekly(
    read("data/daily/editions.json"),
    end,
  )) {
    roundup.push([
      item.category.toUpperCase() + " · " + date,
      item.name,
      "/trends/daily/" + date + "#pick-" + (index + 1),
      item.what + " " + item.hack,
    ]);
  }
  if (!roundup.length) throw Error("No daily editions in the requested week");
}
const links = [
  ...roundup,
  ...(roundup.length
    ? []
    : [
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
      ]),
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
  roundup.length
    ? "Field Notes / This week in AI hardware"
    : "Field Notes / " + post.title,
  roundup.length
    ? roundup.map((r) => r[1]).join(", ")
    : "A build to study and a tool to try this week.",
  roundup.length
    ? "This week’s highest-scoring builds span " +
        [...new Set(roundup.map((r) => r[0].split(" · ")[0]))].join(", ") +
        ". Each project appears once, with an experiment you can try and a link to the evidence."
    : "What would you test before ordering ten boards? Pick one risky detail, like the clearance around an ESP32 antenna, and check it on the bench first.",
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
