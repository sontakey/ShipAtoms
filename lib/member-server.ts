import { currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { memberMode } from "./member-mode";
import { emptyMember, verifiedEmail, type Member } from "./member-data";
import projects from "@/data/projects.json";
import { guides } from "./discoveries";
import { platformsFor } from "./membership";
export const catalog = new Map([
  ...projects.map(
    (p) => [p.slug, { name: p.name, href: "/projects/" + p.slug }] as const,
  ),
  ...guides.map(
    (g) => ["d:" + g.href.slice(13), { name: g.repo, href: g.href }] as const,
  ),
] as [string, { name: string; href: string }][]);
export function feed(follows: string[]) {
  return projects
    .filter((p) => platformsFor(p).some((x) => follows.includes(x.slug)))
    .sort((a, b) => b.pushed.localeCompare(a.pushed))
    .slice(0, 6);
}
export async function identity() {
  const mode = memberMode();
  if (mode === "demo") {
    const raw = (await cookies()).get("sa_demo")?.value;
    const member: Member = raw
      ? JSON.parse(raw)
      : {
          ...emptyMember(),
          designs: [{ name: "Board study", code: "v20", savedAt: Date.now() }],
          projects: [{ slug: projects[0].slug, savedAt: Date.now() }],
          follows: ["raspberry-pi", "arduino"],
        };
    return { member, user: null, email: "" };
  }
  const user = mode === "clerk" ? await currentUser() : null;
  if (!user) return null;
  return {
    user,
    email: verifiedEmail(user.primaryEmailAddress),
    member:
      (user.privateMetadata.shipatoms as Member | undefined) ?? emptyMember(),
  };
}
