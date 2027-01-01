import { parse } from "parse5";

// Ignore examples and non-rendered payloads, including Next hydration scripts.
export function hasEscapedNewline(html) {
  function visit(node) {
    if (node.nodeName === "#text") return node.value.includes("\\n");
    if (["pre", "code", "script", "style", "template"].includes(node.nodeName))
      return false;
    return node.childNodes?.some(visit) ?? false;
  }
  return visit(parse(html));
}
