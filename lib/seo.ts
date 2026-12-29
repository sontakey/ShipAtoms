const titles: Record<string, string> = {
  "/blog/ai-cad-benchmarks-beyond-single-parts": "AI CAD benchmarks: testing parts and working assemblies",
  "/flash": "ESP32 Web Flasher: Flash ESP32 in Your Browser",
  "/collections/stackchan": "StackChan: M5Stack Projects, Firmware and Builds",
  "/collections/open-biosignal-ai": "Open-source BCI, EMG and biosignal AI hardware",
  "/collections/ai-eink-gadgets": "AI e-ink displays and ambient desk gadgets",
  "/collections/ai-lab-instruments": "AI lab instruments and automated workbenches",
  "/collections/ai-drones-rovers": "Open-source AI drones and autonomous rovers",
  "/collections/ai-smart-home": "AI home automation and local smart-home hardware",
  "/build-logs/microduck-kinematics": "Testing Microduck’s feet and camera in 64 poses",
  "/products/adafruit-memento-python-programmable-diy-camera": "Adafruit MEMENTO programmable Python camera",
  "/esp32-projects/wearables-health": "ESP32 wearables, watches and health sensors",
  "/esp32-projects/retro-gaming-keyboards": "ESP32 retro gaming, emulators and keyboards",
  "/esp32-projects/energy-automotive-industrial": "ESP32 energy, automotive and industrial tools",
  "/guides/code-first-eda": "Code-first EDA with atopile, tscircuit and JITX",
  "/guides/fab-mcps-and-apis": "Fab APIs and MCPs: JLCPCB, PCBWay and MacroFab",
};

const descriptions: Record<string, string> = {
  "/tools/esp32-pinout": "Choose a board in the interactive ESP32 pinout explorer, search by pin or function and check boot and memory restrictions.",
  "/tools/heat-set-insert-calculator": "Calculate a bore diameter for your heat-set insert, then adjust it using measurements from a test print.",
  "/tools/fab-estimator": "Enter your PCB trace width and gap to check your layout against published fabrication limits.",
  "/charts/esp32-family-comparison-chart": "Compare ESP32 chip families in a reference table of processor, wireless and peripheral features.",
  "/charts/heat-set-insert-dimensions": "Look up heat-set insert dimensions by thread size in a reference table for 3D printed parts.",
  "/charts/pcb-fab-capabilities-matrix": "Compare PCB manufacturers in a reference matrix of fabrication limits and board specifications.",
};

export function searchTitle(path: string, name: string) {
  if (path === "/") return name + " — From bits to atoms";
  if (path.startsWith("/blog/")) return titles[path] ?? name;
  const suffix = " | ShipAtoms";
  const limit = 60 - suffix.length;
  let title = titles[path] || name;
  if (title.length > limit && path.startsWith("/authors/"))
    title = "Projects by " + name.slice(name.lastIndexOf("@"));
  if (title.length > limit && path.startsWith("/projects/")) {
    const [owner, repo] = name.split("/");
    title = repo.replace(/[-_]+/g, " ").trim();
    if (title.length > limit)
      title = title.slice(0, limit + 1).replace(/\s+\S*$/, "").replace(/ (?:on|and|with|for|a|the|using)$/i, "");
    if (title.length > limit || title.length < 3) title = "Project by @" + owner;
  }
  return title + suffix;
}

export function searchDescription(path: string, summary: string) {
  let text = (descriptions[path] || summary).trim().replace(/\s+/g, " ");
  if (text.length < 55)
    text += path.startsWith("/discoveries/")
      ? " Explore the design and its source repository."
      : " Explore related hardware projects and practical guides on ShipAtoms.";
  if (text.length <= 155) return text;
  const sentence = text.slice(0, 156).match(/^.{54,154}[.!?](?=\s)/);
  if (sentence) return sentence[0];
  // Use an ellipsis for excerpts so a partial clause never reads as a sentence.
  const words = text.slice(0, 155)
    .replace(/\s+\S*$/, "")
    .replace(/(?:\s+(?:and|or|with|for|to|of|a|an|the|in|on|by|from|as|at|that|is))+$/i, "")
    .replace(/[\s,;:.!?–—-]+$/, "");
  if (words.length < 55 || words.length > 154)
    return "Explore the " + path.split("/")[1].replaceAll("-", " ") +
      " section of ShipAtoms for hardware projects, tools and practical guides.";
  return words + "…";
}
