import { readFileSync } from "node:fs";
import { join } from "node:path";
import { create, type Font } from "fontkit";
import { cleanText } from "./share";
import type { SilkFont } from "./artwork";

// The static browser resource and on-demand social images use this same
// set of fixed-width contours. Never send a user's lettering to a font API.
// IBM Plex Mono Bold is supplied by Fontsource under the SIL OFL 1.1.
let cache: SilkFont | undefined;
export function silkFont(): SilkFont {
  if (cache) return cache;
  const glyphs: SilkFont["glyphs"] = {};
  const ops = ["moveTo", "lineTo", "quadraticCurveTo", "closePath"];
  for (const subset of ["latin", "latin-ext"]) {
    const filename = "ibm-plex-mono-" + subset + "-700-normal.woff2";
    const font = create(
      readFileSync(
        join(
          process.cwd(),
          "node_modules/@fontsource/ibm-plex-mono/files",
          filename,
        ),
      ),
    ) as Font;
    if (font.unitsPerEm !== 1000) throw Error("Unexpected silkscreen units.");
    for (const code of font.characterSet) {
      const glyph = font.glyphForCodePoint(code);
      if (
        !glyph.id ||
        glyph.advanceWidth !== 600 ||
        !cleanText(String.fromCodePoint(code))
      )
        continue;
      glyphs[code] = glyph.path.commands.map(({ command, args }) => {
        const op = ops.indexOf(command);
        if (op < 0) throw Error("Unknown silkscreen contour.");
        return [op, ...args];
      });
    }
  }
  return (cache = {
    glyphs,
    unitsPerEm: 1000,
    advanceWidth: 600,
    license: "/fonts/IBM-Plex-Mono-LICENSE.txt",
  });
}
