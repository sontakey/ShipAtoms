import {
  existsSync,
  readFileSync,
  readdirSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { pathToFileURL } from "node:url";
const read = (file) =>
  JSON.parse(readFileSync("data/" + file + ".json", "utf8"));
export function monday(date) {
  const day = new Date(date);
  day.setUTCDate(day.getUTCDate() - ((day.getUTCDay() + 6) % 7));
  return day.toISOString().slice(0, 10);
}

const lessons = {
  "huggingface/lerobot":
    "Follow a robot arm demonstration from recorded observations and actions to the policy that learns to move the arm.",
  "78/xiaozhi-esp32":
    "Trace a spoken request through the chatbot. Compare a tool that controls a local LED with one that asks a cloud service for information.",
  "MaxGramser/homeassistant_espscreen":
    "Study how Tessera fits room temperature, lighting and appliance controls onto a small Home Assistant touchscreen.",
  "HuskerMinion/techo5":
    "Explore how an Echo Show 5 can run a Linux display and voice interface for Home Assistant.",
  "xinnan-tech/xiaozhi-esp32-server":
    "Follow a conversation through speech recognition, a language model and speech synthesis. See which parts run on the server.",
  "BasedHardware/omi":
    "Compare the wearable firmware with the companion app. Trace how audio leaves the device and where the conversation is processed.",
  "pollen-robotics/microduck":
    "Compare the simulator with the onboard software to see how a walking robot turns a movement command into joint motion.",
  "crosspoint-reader/crosspoint-reader":
    "Follow a page turn from the reader’s controls to the e-ink screen. Look for when the firmware refreshes the display.",
  "Gamer92000/echo-dot-assist":
    "Trace the microphone array and wake word engine through the bridge to Home Assistant. Compare the ESPHome and Wyoming paths.",
  "OrcaSlicer/OrcaSlicer":
    "Open a calibration print and inspect the toolpath preview. See how a slicer turns a solid model into a sequence of printer moves.",
};
export function rank(rows, projects, media) {
  const catalog = new Map(projects.map((p) => [p.repo, p]));
  const counts = new Map(),
    picks = [];
  for (const t of [...rows].sort(
    (a, b) => b.score - a.score || a.repo.localeCompare(b.repo, "en"),
  )) {
    const p = catalog.get(t.repo);
    if (
      !p ||
      t.href !== "/projects/" + p.slug ||
      !Number.isFinite(t.score) ||
      t.score <= 0 ||
      !["active", "recent", "early"].includes(t.status)
    )
      continue;
    if (
      p.category_slug === "wireless-mesh-rf-security" ||
      /offensive|pentest|penetration test|badusb|deauth|phish|exploit|marauder|flipper.zero|keystroke inject|jammer|payload inject|red.team|ducky.script/i.test(
        p.repo + " " + p.summary,
      )
    )
      continue;
    const photo = media(p);
    if (!photo || picks.some((x) => x.slug === p.slug)) continue;
    const n = counts.get(p.category) ?? 0;
    if (n >= 2) continue;
    counts.set(p.category, n + 1);
    picks.push({
      slug: p.slug,
      repo: p.repo,
      name: p.name,
      category: p.category,
      lesson: lessons[p.repo] ?? p.summary,
      ...photo,
      score: t.score,
      stars: t.stars,
      forks: t.forks,
      created: t.createdAt,
      push: t.pushedAt,
      release: t.latestRelease?.publishedAt ?? null,
      mentions: t.mentions,
      d7: t.d7,
      d30: t.d30,
      velocity: t.velocity,
    });
    if (picks.length === 10) break;
  }
  return picks;
}
async function generate() {
  const week = monday(new Date()),
    dir = "data/top",
    file = dir + "/" + week + ".json";
  mkdirSync(dir, { recursive: true });
  if (!existsSync(file)) {
    const snapshot = read("category-trends"),
      images = read("images"),
      cards = read("card-media").projects;
    if (
      monday(snapshot.day) !== week ||
      snapshot.day > new Date().toISOString().slice(0, 10)
    )
      throw Error("Refresh category trends for this week first");
    const items = rank(Object.values(snapshot.tools), read("projects"), (p) => {
      const url = cards[p.slug] ?? images[p.slug]?.url;
      if (
        !url ||
        !url.startsWith("https://") ||
        !(
          url.toLowerCase().includes("/" + p.repo.toLowerCase() + "/") ||
          url.startsWith("https://github.com/user-attachments/assets/") ||
          url.startsWith("https://repository-images.githubusercontent.com/")
        )
      )
        return;
      const image =
        (cards[p.slug] ? "/card-media/" : "/projects/") + p.slug + ".webp";
      if (existsSync("public" + image)) return { image, imageSource: url };
    });
    if (items.length !== 10) throw Error("Insufficient eligible projects");
    for (const { slug } of items) {
      const url = "https://shipatoms.com/projects/" + slug;
      const response = await fetch(url, {
        method: "HEAD",
        redirect: "manual",
        signal: AbortSignal.timeout(15000),
      });
      if (response.status !== 200)
        throw Error("Check live project " + url + " (" + response.status + ")");
    }
    const { day, dates, shortDays, longDays } = snapshot;
    writeFileSync(
      file,
      JSON.stringify(
        { week, day, dates, shortDays, longDays, items },
        null,
        2,
      ) + "\n",
      { flag: "wx" },
    );
  }
  const weeks = readdirSync(dir)
    .filter((f) => /^\d{4}-\d\d-\d\d\.json$/.test(f))
    .map((f) => f.slice(0, 10))
    .sort()
    .reverse();
  const index = JSON.stringify(weeks, null, 2) + "\n";
  if (
    !existsSync(dir + "/weeks.json") ||
    readFileSync(dir + "/weeks.json", "utf8") !== index
  )
    writeFileSync(dir + "/weeks.json", index);
  console.log(
    file,
    read("top/" + week).items.map((t) => t.repo + " " + t.score),
  );
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  generate().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
