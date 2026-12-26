import fs from "node:fs";
import sharp from "sharp";
const dir = process.argv[2];
const files = fs.readdirSync("public/" + dir).filter((x) => !x.endsWith(".md"));
fs.writeFileSync(".cache/" + dir + "-names", files.join("\n"));
const list = [];
for (let [i, f] of files.entries()) {
  try {
    list.push({
      input: await sharp("public/" + dir + "/" + f)
        .resize(133, 78, { fit: "contain", background: "#787878" })
        .png()
        .toBuffer(),
      left: (i % 8) * 135,
      top: Math.floor(i / 8) * 80,
    });
  } catch (e) {
    console.log(f, e.message);
  }
}
await sharp({
  create: {
    width: 1080,
    height: Math.ceil(files.length / 8) * 80,
    channels: 3,
    background: "#aaa",
  },
})
  .composite(list)
  .jpeg()
  .toFile(".cache/" + dir + ".jpg");
