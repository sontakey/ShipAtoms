import { createHash } from "node:crypto";

// Ignore framework payloads, styling and our own update labels. Include visible
// prose, destinations, alternative text and media even when a shared component
// or data record (rather than the route file) supplied them.
export function fingerprint(html) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  if (!main) throw Error("Missing main content");
  const content = main
    // Production renders a signup form where offline builds show a fallback.
    .replace(/<aside\b[^>]*class="subscribe(?: [^"]*)?"[^>]*>[\s\S]*?<\/aside>/g, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>|<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/g, "")
    .replace(/<small data-editorial-dates="">[\s\S]*?<\/small>/g, "")
    .replace(/·\s*Updated\s*<time[^>]*>[^<]*<\/time>/g, "")
    .replace(/<[^>]+>/g, tag => " " + (tag.match(/\s(?:href|src|alt|poster|aria-label)="[^"]*"/g) ?? []).join(" ") + " ")
    .replace(/\s+/g, " ").trim();
  return createHash("sha256").update(content).digest("hex");
}

export function revision(previous, current, modified, day) {
  return previous && previous !== current && day > modified ? day : modified;
}
