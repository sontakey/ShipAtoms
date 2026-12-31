import { repositoryPhoto } from "@/lib/cardMedia";
import { projects, projectCard } from "@/lib/catalog";

// Every visitor gets the same public index. No personal list in the request.
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    projects.map((p) => {
      const { href, name, img } = projectCard(p);
      return {
        href,
        name,
        owner: p.repo.split("/")[0],
        img: repositoryPhoto(p.repo) ?? img,
      };
    }),
  );
}
