import { weekly } from "../daily-rank.mjs";
import sharp from "sharp";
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
const editions = read("data/daily/editions.json");
const products = read("data/products.json");
function projectArt(project, device) {
  const selected =
    device ||
    editions
      .flatMap((e) => e.items)
      .find((item) => project && item.project === project && item.device)
      ?.device;
  const board = selected
    ? products.find((p) => p.slug === selected)
    : products.find((p) => project && p.relatedProjects?.includes(project));
  if (board?.image?.path) return [board.image.path, board.image.alt];
  if (project)
    return [
      "/projects/" + project + ".webp",
      projects.find((p) => p.slug === project)?.name || project,
    ];
}

// Keep email clients independent of WebP support. Publish new JPEGs with the issue.
async function photo(source) {
  if (!source) return;
  const [path, alt] = source;
  if (!fs.existsSync("public" + path)) return;
  const file = path
    .slice(1)
    .replaceAll("/", "-")
    .replace(/\.webp$/, ".jpg");
  const image = sharp("public" + path);
  if (path.startsWith("/blog/"))
    image.resize({ width: 1056, withoutEnlargement: true });
  else
    image.resize(960, 416, { fit: "contain", background: "#f1f6f2" }).extend({
      top: 40,
      bottom: 40,
      left: 48,
      right: 48,
      background: "#f1f6f2",
    });
  await image
    .flatten({ background: "#f1f6f2" })
    .jpeg({ quality: 90 })
    .toFile("public/images/newsletter/" + file);
  return { file, alt };
}
const roundup = [];
if (process.argv.includes("--daily")) {
  const end =
    process.env.DAILY_END ||
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "America/Chicago",
    }).format(new Date());
  for (const { date, item, index } of weekly(editions, end)) {
    roundup.push([
      item.category.toUpperCase() + " · " + date,
      item.name,
      "/trends/daily/" + date + "#pick-" + (index + 1),
      item.what + " " + item.hack,
      projectArt(item.project, item.device),
    ]);
  }
  if (!roundup.length) throw Error("No daily editions in the requested week");
}
const usedImages = new Set();
const links = await Promise.all(
  [
    ...roundup,
    ...(roundup.length
      ? []
      : [
          [
            "READ",
            post.title,
            "/blog/" + post.slug,
            post.description,
            ["/blog/" + post.slug + ".webp", "Illustration for " + post.title],
          ],
          [
            "DIRECTORY",
            project.name,
            "/projects/" + project.slug,
            project.summary || project.category,
            projectArt(project.slug),
          ],
          [
            "SOURCE",
            repo.repo,
            repo.url,
            repo.summary ||
              "Explore the repository and check its license before adapting the design.",
            projectArt(repo.slug),
          ],
        ]),
    [
      "BENCH TOOL",
      tool,
      "/tools/" + path,
      note,
      path === "esp32-pinout"
        ? projectArt(null, "espressif-esp32-s3-devkitc-1-n8r8")
        : undefined,
    ],
  ].map(async ([label, title, path, detail, source]) => {
    const url = new URL(path, "https://shipatoms.com");
    url.search = new URLSearchParams({
      utm_source: "shipatoms",
      utm_medium: "email",
      utm_campaign: slug,
      utm_content: label.toLowerCase().replace(" ", "-"),
    });
    // A board may appear in a project and the pinout tool in the same issue.
    if (!source || usedImages.has(source[0]))
      return [label, title, url.href, detail];
    usedImages.add(source[0]);
    return [label, title, url.href, detail, await photo(source)];
  }),
);
const issue = mail(
  roundup.length
    ? "Field Notes / This week in AI hardware"
    : "Field Notes / " + post.title,
  roundup.length
    ? roundup.map((r) => r[1]).join(", ")
    : "A build to study and a tool to try this week.",
  roundup.length
    ? "Pick a build that catches your eye. Each one comes with a small experiment to help you understand how it works."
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
