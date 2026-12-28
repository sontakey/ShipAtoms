import { collect, dir, day, read, save } from "./category-fetch.mjs";
collect();
const rows = read(dir + "/" + day + ".github.json");
const candidates = new Map(rows.map((x) => [x.repo.toLowerCase(), x]));
async function json(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw Error("registry unavailable");
  return res.json();
}
const out = {};
async function check(kind, id) {
  try {
    if (kind === "hf") {
      const model = await json("https://huggingface.co/api/models/" + id);
      if (model.id === id && Number.isInteger(model.downloads))
        for (const x of rows)
          if (
            x.homepageUrl?.replace(/\/$/, "") ===
            "https://huggingface.co/" + id
          )
            out[x.repo] = { kind, id, days: 30, downloads: model.downloads };
      return;
    }
    const npm = kind === "npm";
    const meta = await json(
      npm
        ? "https://registry.npmjs.org/" + encodeURIComponent(id) + "/latest"
        : "https://pypi.org/pypi/" + id + "/json",
    );
    const urls = npm
      ? [meta.repository?.url]
      : Object.values(meta.info.project_urls ?? {});
    for (const url of urls) {
      const repo = url?.match(
        /github\.com[/:]([\w.-]+\/[\w.-]+?)(?:\.git)?(?:\/|$)/i,
      )?.[1];
      const x = candidates.get(repo?.toLowerCase());
      if (!x) continue;
      const stats = await json(
        npm
          ? "https://api.npmjs.org/downloads/point/last-week/" + id
          : "https://pypistats.org/api/packages/" + id + "/recent",
      );
      const downloads = npm ? stats.downloads : stats.data.last_week;
      if (Number.isInteger(downloads))
        out[x.repo] = { kind, id, days: 7, downloads };
      break;
    }
  } catch {
    console.warn("No verified count", kind, id);
  }
}
const links = new Set(
  [
    "cadquery",
    "build123d",
    "esptool",
    "platformio",
    "lerobot",
    "esphome",
    "aioesphomeapi",
    "openwakeword",
    "kikit",
    "picamera2",
    "pyocd",
    "ultralytics",
    "openai-whisper",
    "open-interpreter",
    "kicad-python",
    "platformio-core",
    "openai",
    "piper-tts",
    "meshtastic",
    "adafruit-circuitpython-ble",
    "faster-whisper",
    "onnxruntime",
    "esphome-dashboard",
    "openvino",
    "wyoming",
    "esp-idf-monitor",
    "ollama",
    "llama-cpp-python",
  ].map((id) => "pypi:" + id),
);
for (const id of [
  "tscircuit",
  "esptool-js",
  "esp-web-tools",
  "@tscircuit/cli",
  "@tscircuit/pcb-viewer",
  "circuit-json-to-gerber",
  "circuit-json-to-kicad",
  "kicad-to-circuit-json",
  "altium-to-circuit-json",
  "circuit-json-to-altium",
  "altiumts",
  "kicad-viewer",
  "@tensorflow/tfjs",
])
  links.add("npm:" + id);
for (const { homepageUrl: url } of rows) {
  const m = url?.match(
    /^https:\/\/(?:www\.)?(pypi.org\/project|npmjs.com\/package|huggingface.co)\/([\w@.-]+(?:\/[\w.-]+)?)\/?$/,
  );
  if (m && !/^(spaces|docs|datasets)\//.test(m[2]))
    links.add(
      (m[1].startsWith("pypi")
        ? "pypi"
        : m[1].startsWith("npm")
          ? "npm"
          : "hf") +
        ":" +
        m[2],
    );
}
const queue = [...links];
await Promise.all(
  Array.from({ length: 3 }, async () => {
    while (queue.length) await check(...queue.shift().split(":"));
  }),
);
console.log("Adoption", Object.keys(out).length);
save(dir + "/" + day + ".adoption.json", out);
