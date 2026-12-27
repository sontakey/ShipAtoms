export function sceneFor(key: string, position?: number) {
  const alternate =
    (position ?? [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0)) % 2;
  if (/^\/(charts|glossary|guides)\//.test(key)) {
    if (/esp32|pinout|gerber/.test(key)) return "devices";
    if (/insert|tolerance|fabricat|dfm/.test(key)) return "manufacturing";
    if (/trace|circuit|pcb/.test(key)) return "platforms";
    if (/code|eda|cad/.test(key)) return "software";
    return alternate ? "research" : "projects";
  }
  // Generic robot illustrations belong only on broad robotics indexes.
  if (/^\/(robots|robotics)$/.test(key)) return "featured-robots";
  if (/robot|stack-?chan|microduck|rover|humanoid|^\/products\//i.test(key))
    return alternate ? "devices-alt" : "devices";
  if (/manufactur|print|fabricat|machin|cad\b/i.test(key))
    return "manufacturing";
  if (/software|firmware|library|sdk/i.test(key))
    return alternate ? "software-alt" : "software";
  if (/products|hardware|device|board/i.test(key))
    return alternate ? "devices-alt" : "devices";
  if (/research|charts|data|trends/.test(key)) return "research";
  if (/platform/.test(key)) return "platforms";
  if (/blog|guides/.test(key)) return alternate ? "blog-alt" : "blog";
  return alternate ? "projects-alt" : "projects";
}
