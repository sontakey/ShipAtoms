type Project = { name: string; repo: string };

export function duplicateLabels(projects: Project[]) {
  const titles = new Map<string, Set<string>>();
  for (const { name, repo } of projects) {
    const key = name.trim().toLowerCase();
    const repos = titles.get(key) ?? new Set<string>();
    repos.add(repo.toLowerCase());
    titles.set(key, repos);
  }
  const labels = new Map<string, string>();
  for (const { name, repo } of projects) {
    const repos = titles.get(name.trim().toLowerCase())!;
    if (repos.size < 2) continue;
    const owner = repo.split("/")[0];
    const sameOwner = [...repos].some(
      (other) => other !== repo.toLowerCase() && other.startsWith(owner.toLowerCase() + "/"),
    );
    labels.set(repo.toLowerCase(), sameOwner || owner.toLowerCase() === name.trim().toLowerCase() ? repo : owner);
  }
  return labels;
}
