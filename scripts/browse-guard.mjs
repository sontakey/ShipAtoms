// Instrument inputs configure a model, chart or plan, never a results list.
// Cap existing native selects so a new control in these files still fails.
const instruments = new Map([
  ["app/build-planner/Planner.tsx", 3],
  ["app/lessons/microduck/Lab.tsx", 1],
  ["app/mcp/Agents.tsx", 2],
  ["components/AuthorMap.tsx", 1],
  ["components/Charts.tsx", 1],
  ["components/Rotation.tsx", 1],
]);
export function browseErrors(path, source) {
  if (
    !/^(app|components)\/.*\.[jt]sx?$/.test(path) ||
    path === "components/Filters.tsx" ||
    path === "components/SectionRail.tsx"
  )
    return [];
  const problems = [];
  if (
    path !== "components/PageKit.tsx" &&
    /<input\b[^>]*\b(?:type\s*=\s*\{?\s*["']search["']|placeholder\s*=\s*["']Search\b)/i.test(
      source,
    )
  )
    problems.push("use SearchField");
  if ((source.match(/<select\b/g) || []).length > (instruments.get(path) || 0))
    problems.push("use FilterSelect");
  if (
    /<button\b[^>]*>\s*(?:Clear all|Reset filters|Filters\s*[+{])|>\s*No matches\s*<|\{[\w.]+\.length\}\s+results\b|className=["'](?:filter-bar|uLinks|uToggle|uBar|section-nav)["']/.test(
      source,
    ) &&
    path !== "components/PageKit.tsx"
  )
    problems.push("use FilterBar, ResultCount, NoMatches or SectionNav");
  return problems;
}
