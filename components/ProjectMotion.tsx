import type { projects } from "@/lib/catalog";
import { motionFor } from "@/lib/projectMotion";
import { Icon } from "./Icon";
import { preload } from "react-dom";
import { MotionPlayer } from "./MotionPlayer";
import { ActionLink } from "./ShellKit";
import "./project-motion.css";

export function ProjectMotion({
  project,
}: {
  project: (typeof projects)[number];
}) {
  const motion = motionFor(project);
  const film = "film" in motion;
  if (film) preload(motion.film.poster, { as: "image", fetchPriority: "high" });
  return (
    <figure
      id="animation"
      className="project-motion"
      data-project-motion={film ? "film" : motion.scene.subject}
      data-motion-set={film ? undefined : motion.scene.set}
    >
      <MotionPlayer
        key={project.slug}
        label={project.name + " · " + motion.title}
        media={film ? motion.film : motion.scene}
      />
      <figcaption>
        <small>
          <Icon kind="video" /> {film ? "ShipAtoms film" : "Illustration"}
        </small>
        <strong>{motion.title}</strong>
        <p className="sr-only" id="animation-description">{motion.description}</p>
        <ActionLink className="motion-reference" href={motion.reference}>
          {motion.reference === project.url
            ? "Project source"
            : "Project README"}{" "}
          <Icon kind="external" />
        </ActionLink>
      </figcaption>
    </figure>
  );
}
