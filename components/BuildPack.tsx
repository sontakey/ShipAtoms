import { projectInfo } from "@/lib/buildPacks";
import { Panel } from "./LibraryKit";
import { Copy } from "./Copy";

export function BuildPack({ slug }: { slug: string }) {
  const p = projectInfo(slug);
  if (!p) return null;
  const url = "/api/context/projects/" + slug;
  return (
    <div className="hub project-pack">
      <Panel id="build-pack" title="Project build pack">
        <p>
          {p.checked ? (
            <>
              <strong>Manually checked · {p.checked}</strong> · Documentation
              only
              <br />
              {p.board}
            </>
          ) : (
            <>
              <strong>Auto-generated · Partial</strong>
              <br />
              Board, wiring and setup are unverified. Use this prompt to check
              the repository before you build.
            </>
          )}
        </p>
        <div className="controls">
          <Copy url={url} label="Copy prompt for Cursor or Claude" />
          <a href={url}>Read prompt</a>
          <a href={url} download={slug + "-build-pack.md"}>
            Download .md
          </a>
        </div>
      </Panel>
    </div>
  );
}
