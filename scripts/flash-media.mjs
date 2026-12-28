// Collect URLs for human review only. Never fetch arbitrary README destinations.
export function readmeMedia(repo, license, readme) {
  if (
    typeof readme?.content !== "string" ||
    readme.encoding !== "base64" ||
    !readme.download_url?.startsWith(
      "https://raw.githubusercontent.com/" + repo + "/",
    )
  )
    return [];
  const body = Buffer.from(readme.content, "base64")
    .toString("utf8")
    .replace(/<!--[\s\S]*?-->|\x60\x60\x60[\s\S]*?\x60\x60\x60/g, "");
  const candidates = new Map();
  function include(value, hint) {
    const raw = value.trim().replaceAll("&amp;", "&");
    if (
      !raw ||
      (raw.startsWith("/") && !raw.startsWith("//")) ||
      !URL.canParse(raw, readme.download_url)
    )
      return;
    const url = new URL(raw, readme.download_url);
    if (url.protocol !== "https:" || url.username || url.password || url.port)
      return;
    const host = url.hostname;
    let kind;
    if (
      [
        "youtube.com",
        "www.youtube.com",
        "youtu.be",
        "www.youtube-nocookie.com",
      ].includes(host)
    ) {
      const id =
        host === "youtu.be"
          ? url.pathname.slice(1)
          : url.pathname === "/watch"
            ? url.searchParams.get("v")
            : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)$/)?.[1];
      if (!id || !/^[\w-]{11}$/.test(id)) return;
      kind = "youtube";
      url.href = "https://www.youtube.com/watch?v=" + id;
    } else {
      if (host === "github.com" && url.pathname.startsWith("/" + repo + "/")) {
        url.href = url.href.replace(
          /^https:\/\/github.com\/([^/]+\/[^/]+)\/(blob|raw)\//,
          "https://raw.githubusercontent.com/$1/",
        );
      }
      if (
        url.hostname === "raw.githubusercontent.com" &&
        url.pathname.startsWith("/" + repo + "/")
      ) {
        if (
          /badge|shield|logo|favicon|\/icons?\/|avatar|sponsor/i.test(
            url.pathname,
          )
        )
          return;
        url.pathname = url.pathname.replace(
          "/" + repo + "/refs/heads/",
          "/" + repo + "/",
        );
        if (/\.(png|webp|jpe?g|gif|avif)$/i.test(url.pathname)) kind = "image";
        if (/\.(mp4|webm|mov)$/i.test(url.pathname)) kind = "video";
      } else if (
        host === "github.com" &&
        /^\/user-attachments\/assets\/[a-f0-9-]{36}$/i.test(url.pathname)
      ) {
        kind = hint ?? "attachment";
      }
      if (!kind) return;
    }
    if (kind !== "youtube") url.search = "";
    url.hash = "";
    if (!candidates.has(url.href))
      candidates.set(url.href, {
        repo,
        license,
        kind,
        url: url.href,
        source: readme.html_url,
      });
  }
  for (const m of body.matchAll(
    /<(img|video|source)\b[^>]*?\bsrc=["']([^"']+)["']/gi,
  ))
    include(m[2], m[1].toLowerCase() === "img" ? "image" : "video");
  for (const m of body.matchAll(/(!?)\[[^\]]*\]\(<?([^\s)>]+)/g))
    include(m[2], m[1] ? "image" : undefined);
  for (const m of body.matchAll(/https:\/\/[^\s<>"')\]]+/g)) include(m[0]);
  return [...candidates.values()].sort(
    (a, b) =>
      Number(b.kind === "youtube" || b.kind === "video") -
      Number(a.kind === "youtube" || a.kind === "video"),
  );
}
