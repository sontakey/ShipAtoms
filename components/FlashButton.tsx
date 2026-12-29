import { CodeBlock } from "./CodeBlock";

export function flashMarkdown(path: string) {
  return (
    "[![Flash in browser](https://shipatoms.com/badges/flash.svg)](https://shipatoms.com" +
    path +
    "?ref=flash-button)"
  );
}
export function FlashButton({ path, name }: { path: string; name: string }) {
  return (
    <div className="my-5 min-w-0">
      <a
        href={path + "?ref=flash-button"}
        aria-label={"View installation options for " + name}
      >
        <img
          className="mb-3"
          loading="lazy"
          src="/badges/flash.svg"
          width="210"
          height="40"
          alt="Flash in browser"
        />
      </a>
      <p>
        Send readers to the {name} install page. Available methods depend on the
        board and firmware.
      </p>
      <CodeBlock label="README Markdown" text={flashMarkdown(path)} />
    </div>
  );
}
