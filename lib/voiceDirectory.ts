import { projectLabel } from "./catalog";
import voices from "@/data/voice.json";
import { deviceFilters, licenseFamily } from "./voiceFilters";

// Keep revision data and research notes on the server.
export const directory = voices.map(
  ({
    href,
    repo,
    name,
    group,
    summary,
    devices,
    processing,
    explanation,
    license,
    archived,
  }) => ({
    href,
    repo,
    name: [name, projectLabel(repo)].filter(Boolean).join(" · "),
    group,
    summary,
    devices,
    processing,
    explanation,
    license,
    archived,
  }),
);
export type VoiceRow = (typeof directory)[number];

function counts(values: string[]) {
  const result: Record<string, number> = {};
  for (const value of values) result[value] = (result[value] || 0) + 1;
  return result;
}

// Supply accurate options and counts before the visitor starts filtering.
export const overview = {
  group: counts(directory.map((x) => x.group)),
  license: counts(directory.map((x) => licenseFamily(x.license))),
  device: counts(directory.flatMap((x) => deviceFilters(x.devices))),
  processing: counts(directory.map((x) => x.processing)),
};

export const licenses = [...new Set(directory.map((x) => x.license))];
