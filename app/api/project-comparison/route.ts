import { projects } from "@/lib/catalog";
import { profiles } from "@/lib/profiles";
export const dynamic = "force-static";
export function GET() {
  return Response.json(
    Object.fromEntries(
      projects.map((p) => [
        "/projects/" + p.slug,
        {
          chips: p.chips.join(", "),
          license: /^(unknown|none|no license|unverified)/i.test(p.license)
            ? ""
            : p.license,
          requirements:
            profiles[p.slug]?.hardwareAndRequirements?.prerequisites?.join(
              " · ",
            ),
          url: p.url,
        },
      ]),
    ),
  );
}
