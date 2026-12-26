import pins from "@/data/pins.json";
export const checked = "2026-12-26";
export const insertRows = [
  ["M2", 3, 3.6, 3.2, 1.3],
  ["M2.5", 4, 4.6, 4, 1.6],
  ["M3", 5.7, 4.6, 4, 1.6],
  ["M4", 8.1, 6.3, 5.7, 2.1],
  ["M5", 9.5, 7.1, 6.5, 2.6],
  ["M6", 12.7, 8.7, 8.1, 3.3],
] as const;
export const processes = [
  ["FDM", 0.5, 0.5],
  ["SLA", 0.5, 0.1],
  ["SLS", 0.3, 0.3],
] as const;
export const fabs = [
  {
    name: "JLCPCB",
    logo: "jlcpcb",
    limit: 0.1,
    lead: "24 h build advertised, FR-4",
    url: "https://jlcpcb.com/capabilities/pcb-capabilities",
  },
  {
    name: "PCBWay",
    logo: "pcbway",
    limit: 0.1,
    lead: "24 h prototype build advertised",
    url: "https://www.pcbway.com/capabilities.html",
  },
  {
    name: "OSH Park",
    logo: "oshpark",
    limit: 6 * 0.0254,
    lead: "Ships in 9–12 calendar days",
    url: "https://docs.oshpark.com/services/two-layer/",
  },
  {
    name: "Seeed Fusion",
    logo: "seeed",
    limit: 4 * 0.0254,
    lead: "Depends on configuration, confirmation to packing",
    url: "https://wiki.seeedstudio.com/Service_for_Fusion_PCB/",
  },
];
export const boards = pins;
export const cautions = [
  "WROOM-32E layout. Leave D0–D3, CMD and CLK for flash. GPIO16 and GPIO17 are reserved on WROVER.",
  "GPIO35–37 are reserved on octal flash or PSRAM variants and WROOM-2. Check the module marking.",
  "GPIO2, GPIO8 and GPIO9 set boot options at reset. GPIO8 also drives the RGB LED.",
];
export function current(mil: number, external: boolean, rise: number) {
  return (external ? 0.048 : 0.024) * rise ** 0.44 * (mil * 1.378) ** 0.725;
}
export const specs = {
  insert:
    "https://cdn.shopify.com/s/files/1/0654/4821/4767/files/Poster_Dimensions-Guidlines.pdf?v=1751444185",
  fit: "https://www.hubs.com/knowledge-base/dimensional-accuracy-3d-printed-parts/",
  trace: "https://www.4pcb.com/trace-width-calculator.html",
};
