import type { setupFor } from "@/lib/projectSetup";
import { SectionHeading } from "./LibraryKit";
export function ProjectSetup({
  guide,
}: {
  guide: NonNullable<ReturnType<typeof setupFor>>;
}) {
  return (
    <>
      <section id="setup">
        <SectionHeading>Setup</SectionHeading>
        {"warning" in guide && (
          <p>
            <strong>Before you start. </strong>
            {guide.warning}
          </p>
        )}
        <ol>
          {guide.setup.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      <section id="troubleshooting">
        <SectionHeading>Troubleshooting</SectionHeading>
        {guide.trouble.map((note) => (
          <p key={note}>{note}</p>
        ))}
        <p>
          Setup and troubleshooting sources checked{" "}
          <time dateTime={guide.checked}>{guide.checked}</time>.
        </p>
        <ul>
          {Object.entries(guide.sources).map(([name, url]) => (
            <li key={name}>
              <a href={url}>{name}</a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
