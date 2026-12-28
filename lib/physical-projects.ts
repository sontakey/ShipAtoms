import { items, labels } from "./unified";
import { norm, token } from "./filters";
import entries from "@/data/physical-ai.json";

export type Matches = Record<string, { name: string; href: string }[]>;

// Only named devices and families have meaningful catalog matches.
const general = new Set([
  "GPU",
  "Camera",
  "Workstation",
  "Controller",
  "3D printer",
  "Servo arm",
  "Desktop robot",
  "Legged robot",
  "Wheeled base",
  "Embedded board",
  "Flight controller",
  "Range sensor",
  "Onboard computer",
  "Motor driver",
]);

export function deviceProjects() {
  const result: Matches = {};
  const curated = new Set(entries.map((e) => e.href));
  const catalog = items.filter(
    (x) => x.type.includes("project") && !curated.has(x.href),
  );
  for (const device of new Set(entries.flatMap((e) => e.hardware))) {
    if (general.has(device)) continue;
    const term = norm(device);
    const ids = new Set(
      Object.entries(labels.device)
        .filter(([, name]) => norm(name).includes(term))
        .map(([id]) => id),
    );
    // Permit spelling variants such as Stack-Chan, but never match UMI inside another word.
    const word = token(device).replaceAll("-", "[ _-]*");
    const mention = new RegExp(
      "(?:^|[^a-z0-9])" + word + "(?:$|[^a-z0-9])",
      "i",
    );
    const found = catalog.filter(
      (x) =>
        x.device.some((id) => ids.has(id)) ||
        x.chip.includes(token(device)) ||
        mention.test(x.name + " " + x.summary),
    );
    if (found.length)
      result[device] = found.map(({ href, name }) => ({ href, name }));
  }
  return result;
}
