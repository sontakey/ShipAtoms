import { currentUser } from "@clerk/nextjs/server";
import { cookies } from "next/headers";
import { memberMode } from "./member-mode";
import { emptyMember, verifiedEmail, type Member } from "./member-data";
import projects from "@/data/projects.json";
import { guides } from "./discoveries";
import { platformsFor } from "./membership";
const names: Record<string, string> = {
  "raspberrypi--pico-sdk": "Raspberry Pi Pico development kit",
  "openstickcommunity--gp2040-ce": "Pico arcade controller firmware",
  "frameos--frameos": "FrameOS smart displays",
  "hardcoreerik--orcsdr": "OrcSDR touchscreen radio",
  "maziggy--bambuddy": "Bambu printer dashboard",
  "adolanium--hermes-gadget-sdk": "Hermes voice and text devices",
  "ruvnet--ruview": "RuView Wi-Fi motion sensing",
  "scottbez1--smartknob": "SmartKnob haptic dial",
  "wled--wled": "WLED lighting controller",
};
export function projectName(slug: string, title: string) {
  return (
    names[slug] ??
    title
      .replace(/[_-]+/g, " ")
      .replace(/([a-z])([A-Z][a-z])/g, "$1 $2")
      .replace(/\b[a-z]/g, (c) => c.toUpperCase())
      .replace(/\bEsp(32|8266)/g, "ESP$1")
      .replace(/\b(Sdk|Api|Pcb|Usb|Iot|Ai|Fpga)\b/g, (word) =>
        word.toUpperCase(),
      )
      .trim()
  );
}
export const catalog = new Map<
  string,
  { name: string; repo: string; href: string; tag: string }
>();
for (const p of projects) {
  const board = platformsFor(p)[0]?.name;
  catalog.set(p.slug, {
    name: projectName(p.slug, p.name),
    repo: p.repo,
    href: "/projects/" + p.slug,
    tag:
      [p.chips[0], board].filter(Boolean).join(" · ") ||
      p.category.split(",")[0],
  });
}
for (const g of guides) {
  const slug = "d:" + g.href.slice(13);
  catalog.set(slug, {
    name: projectName(slug, g.name!),
    repo: g.repo,
    href: g.href,
    tag: g.chips?.[0] || g.topics[0],
  });
}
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
          designs: ["Afterglow", "Luna", "Helios"].map((name, i) => ({
            name,
            code: "v2" + i,
            savedAt: Date.now(),
          })),
          projects: [
            "ruvnet--ruview",
            "scottbez1--smartknob",
            "wled--wled",
          ].map((slug) => ({ slug, savedAt: Date.now() })),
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
