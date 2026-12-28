import entries from "@/data/physical-ai.json";
export const hub = "/physical-ai";
export const learn = hub + "/learn";
export const guides = entries.filter((x) => x.href.startsWith(hub + "/"));
export const physicalPages = [
  {
    href: hub,
    name: "Physical AI",
    summary:
      "Physical AI devices sense the real world and act on what they detect. Use vibe manufacturing to describe a robot in chat, design its board and body, then teach it to move.",
  },
  {
    href: learn,
    name: "Build your first physical AI device",
    summary:
      "Start with one sentence and finish with a test you can repeat. Design a desktop arm, a rover or a walking robot with AI, then check each decision at the bench.",
  },
  ...guides,
].map(({ name, href, summary }) => ({
  name,
  href,
  summary,
  section: "physical-ai",
}));
