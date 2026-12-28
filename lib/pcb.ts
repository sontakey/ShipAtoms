import tools from "@/data/pcb-tools.json";
export type PcbTool = (typeof tools)[number];
export const pcbTools = tools;
export const pcbProfiles = tools.filter((t) => !t.existing);
export const pcbHub = {
  name: "PCB viewers and converters",
  href: "/pcb-tools",
  section: "hacker-tools",
  summary:
    "Compare tools for opening boards, translating schematics and checking fabrication files. Start with your file format and decide where the design can be processed.",
};
export const pcbPages = [
  pcbHub,
  ...pcbProfiles.map(({ name, href, summary }) => ({
    name,
    href,
    summary,
    section: "software",
  })),
];
