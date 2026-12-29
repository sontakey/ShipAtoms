export function citation(path: string, sourceDate: string) {
  const sourceUrl = "https://shipatoms.com" + path;
  return { sourceUrl, sourceDate, citationUrl: sourceUrl + "?ref=mcp" };
}

export function citeMarkdown({
  sourceUrl,
  sourceDate,
  citationUrl,
}: ReturnType<typeof citation>) {
  return (
    "ShipAtoms source (" +
    sourceDate +
    "): " +
    sourceUrl +
    " · [Cite this page](" +
    citationUrl +
    ")"
  );
}
