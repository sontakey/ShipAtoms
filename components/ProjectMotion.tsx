import type { projects } from "@/lib/catalog";
import { motionFor } from "@/lib/projectMotion";
import { Icon } from "./Icon";
import { SectionHeading } from "./LibraryKit";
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
        <SectionHeading>{motion.title}</SectionHeading>
        <p id="animation-description">{motion.description}</p>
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
