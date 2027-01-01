import snapshot from "../../data/category-trends.json";
import films from "../../data/project-films.json";
import { projects } from "../../lib/catalog";
import { motionFor } from "../../lib/projectMotion";

// A short snapshot is not necessarily a week. Only compare matched observations.
const paths = new Set(projects.map((p) => "/projects/" + p.slug));
const tracked = Object.values(snapshot.tools).filter((t) => paths.has(t.href));
const total = tracked.sort((a, b) => b.stars - a.stars)[0];
const gained = tracked
  .filter((t) => t.d7?.stars != null)
  .sort((a, b) => b.d7!.stars - a.d7!.stars)[0];
console.log(
  "Trend snapshot",
  snapshot.day,
  "·",
  tracked.length,
  "catalog projects",
);
if (total) console.log("Most stars", total.stars, total.href);
if (gained)
  console.log(
    "Most stars gained over",
    snapshot.shortDays,
    "days",
    gained.d7!.stars,
    gained.href,
  );
const counts: Record<string, number> = {};
const sets = new Set<string>();
const sequences = new Set<string>();
const stages: Record<string, number> = {};
for (const project of projects) {
  const motion = motionFor(project);
  const key = "film" in motion ? "film" : motion.scene.subject;
  counts[key] = (counts[key] ?? 0) + 1;
  if ("scene" in motion) {
    sets.add(motion.scene.set);
    const { stage } = motion.scene;
    stages[stage] = (stages[stage] ?? 0) + 1;
    sequences.add(motion.scene.cues.map((c) => c.kind).join("/"));
  }
  if ("scene" in motion && Object.hasOwn(films, project.slug))
    console.warn(
      "Using an illustration until the film's source is reviewed again",
      project.slug,
    );
}
console.log("Animation coverage", projects.length, counts);
console.log(
  projects.length - (counts.film ?? 0),
  "generated loops using",
  sequences.size,
  "shot sequences and",
  sets.size,
  "sets",
);
console.log("Scene families", Object.keys(stages).length, stages);
