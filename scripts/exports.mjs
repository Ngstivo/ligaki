import sharp from "sharp";
import { mkdir, readdir } from "node:fs/promises";
await mkdir("print-files", { recursive: true });
const previews = [];
for (const file of (await readdir("public/prints")).sort()) {
  const art = sharp("public/prints/" + file);
  const { width, height, hasAlpha } = await art.metadata();
  if (!hasAlpha || width !== 4500 || height !== 4500) throw Error(file);
  const i = previews.length;
  previews.push({
    input: await art.clone().resize(200).png().toBuffer(),
    top: Math.floor(i / 4) * 220 + 10,
    left: (i % 4) * 220 + 10,
  });
  await art
    .withMetadata({ density: 300 })
    .png()
    .toFile("print-files/" + file.replace(".svg", ".png"));
}
await sharp({
  create: { width: 880, height: 880, channels: 3, background: "#ded5c7" },
})
  .composite(previews)
  .png()
  .toFile("print-files/overview.png");
