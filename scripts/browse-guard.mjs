// Instrument inputs configure a model, chart or plan, never a results list.
// Cap existing native selects so a new control in these files still fails.
const instruments = new Map([
  // The inquiry select submits a named form field, never a results filter.
  ["app/advertise/Inquiry.tsx", 1],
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
  const shared = [
    ["Navigation", /<header\b/],
    ["Footer", /<footer\b/],
    ["PageKit", /aria-label=["']Breadcrumb["']|className=["'](?:trail|hero-identity|scene scene-banner page-hero)["']/],
    ["LibraryKit", /className=["'](?:resource-link|resource-grid|library-panel)["']/],
    ["Cards", /className=["']card["']/],
    ["ShellKit", /className=["'](?:btn|seg|resource-photo|hardware-thumb)(?:\s|["'])/],
  ];
  for (const [owner, pattern] of shared)
    if (path !== `components/${owner}.tsx` && pattern.test(source))
      problems.push(`use ${owner} for shared page UI`);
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
    /<button\b[^>]*>\s*(?:Clear all|Reset filters|Filters\s*[+{])|>\s*No matches\s*<|\{[\w.]+\.length\}\s+results\b|className=["'](?:filter-bar|uLinks|uToggle|uBar|pills|map-jump|section-nav)["']/.test(
      source,
    ) &&
    path !== "components/PageKit.tsx"
  )
    problems.push("use FilterBar, ResultCount, NoMatches or SectionNav");
  return problems;
}
