import { authors, neighbors, owner, sources } from "./source";
import { profiles } from "./profiles";
type Author = (typeof authors)[number];
export function peers(a: Author) {
  const seen = new Set<string>();
  return a.works
    .flatMap((p) => neighbors(p, true))
    .sort((a, b) => b.score - a.score)
    .filter(({ q }) => {
      const id = owner(q);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    })
    .slice(0, 4)
    .map(({ q, why }) => ({ id: owner(q), repo: q.repo, slug: q.slug, why }));
}
export function authorNodes() {
  const nodes = authors.map((a) => ({
    id: a.slug,
    name: a.name,
    handle: a.login,
    avatar: a.avatar_url,
    bio: a.bio || a.summary,
    field: a.field,
    org: a.org,
    location: a.location,
    website: a.website,
    works: a.works.map((p) => ({ name: p.name, slug: p.slug })),
    peers: peers(a),
    keywords: [
      ...new Set(
        a.works.flatMap((p) => [
          ...p.chips,
          ...(profiles[p.slug]?.hardwareAndRequirements.supportedHardware ||
            []),
          ...sources[p.slug].mentions,
          ...sources[p.slug].boards,
          p.hardware_type || "",
          p.category,
        ]),
      ),
    ].join(" "),
  }));
  return nodes;
}
