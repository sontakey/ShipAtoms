export function sceneFor(key: string, position?: number) {
  const alternate =
    (position ?? [...key].reduce((sum, c) => sum + c.charCodeAt(0), 0)) % 2;
  if (/robot|stack-?chan|rover|humanoid/i.test(key)) return "robots";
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
