import { FlashButton } from "./FlashButton";
import { browserProjects, appPath } from "@/lib/flash";
import { bySlug } from "@/lib/sharing";
import { Featured } from "./Featured";
import { Copy } from "./Copy";
import { ActionLink } from "./ShellKit";
export function ShareKit({ slug }: { slug: string }) {
  const p = bySlug.get(slug)!;
  const firmware = browserProjects.find(
    (f) =>
      f.repo
        .toLowerCase()
        .replace("https://github.com/", "")
        .replace("/", "--") === slug,
  );
  const url = "https://shipatoms.com" + p.href;
  const image = "/api/og/project/" + slug;
  const topic = [p.board, p.category].filter(Boolean).join(" / ");
  const title = p.name + " (" + topic + ")";
  return (
    <div className="study share-kit my-8 min-w-0">
      <a href="/badges">Get README Badge</a>
      <Featured slug={slug} name={p.name} url={url} />
      <details className="supplement">
        <summary className="cursor-pointer">Share kit for {p.name}</summary>
        {firmware ? (
          <FlashButton path={appPath(firmware)} name={firmware.name} />
        ) : (
          <a href="/badge#flash-button">
            Get a Flash in browser button for firmware
          </a>
        )}
        <img
          loading="lazy"
          className="my-5 rounded-xl w-full max-w-2xl"
          src={image}
          width="1200"
          height="630"
          alt={p.name + " social card"}
        />
        <div className="shareTools">
          <Copy
            label="Copy image link"
            value={"https://shipatoms.com" + image}
          />
          <ActionLink href={image} download={slug + ".png"}>
            Download card
          </ActionLink>
        </div>
        <p>
          Pick a community that fits your build. Add a detail about what you
          tested before posting.
        </p>
        {Object.entries({
          "X / Twitter": `I put together ${title}. Here’s the ShipAtoms page if you want to dig into the project: ${url}`,
          "Reddit r/esp32": `I’m sharing ${title}. If you’ve worked on something similar with an ESP32, what would you test first?\n\n${url}`,
          "Reddit r/embedded": `I’ve been working on ${title}. I’d like feedback on what another developer would need to reproduce it. What’s missing from the setup?\n\n${url}`,
          "Show HN": `Show HN: ${p.name} – ${topic}\n\n${url}\n\nI made ${p.name}. I’d love to hear what you tried and where you got stuck.`,
        }).map(([label, value]) => (
          <div className="snippet" key={label}>
            <h3>{label}</h3>
            <p className="whitespace-pre-wrap break-words">{value}</p>
            <Copy label={"Copy " + label} value={value} />
          </div>
        ))}
      </details>
    </div>
  );
}
