import avatars from "@/data/owner-avatars.json";
import authors from "@/data/authors.json";

const cached: Record<string, { path: string; source: string }> = avatars;
const accounts: Record<string, { avatar_url: string }> = authors;

// Owner images are independent of whether ShipAtoms has an author profile.
export function ownerAvatar(owner?: string, localOnly = false): string {
  if (!owner) return "";
  const key = owner.toLowerCase();
  if (Object.hasOwn(cached, key)) return cached[key].path;
  if (localOnly) return "";
  // Newly added owners still show their GitHub image before the next cache run.
  if (Object.hasOwn(accounts, key) && accounts[key].avatar_url)
    return accounts[key].avatar_url;
  return /^[a-z0-9][a-z0-9_.-]*$/i.test(owner)
    ? "https://github.com/" + encodeURIComponent(owner) + ".png?size=160"
    : "";
}
