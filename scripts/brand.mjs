import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// Outlined, font-independent six-letter mark. Coordinates in a 152 x 26 box.
const letters =
  "M0 1H6.5V19H19V25H0Z M28 1H34.5V25H28Z M69 6L64 10C59 3 50 6 50 13C50 19 56 22 63 18V16H56V11H69V21C60 30 43.5 26 43.5 13C43.5 0 59 -4 69 6Z M76 25L86 1H93L103 25H96L94.5 21H84.5L83 25Z M86.5 15.5H92.5L89.5 8Z M111 1H117.5V10L126.5 1H135L124 12L135.5 25H127L119.5 16L117.5 18V25H111Z M145 1H151.5V25H145Z";
function mark(color) {
  return (
    '<path aria-label="LIGAKI" fill-rule="evenodd" fill="' +
    color +
    '" d="' +
    letters +
    '"/>'
  );
}
const ink = "#201e1a",
  ivory = "#fff0ce";
await mkdir("public/branded", { recursive: true });
await mkdir("branded-files", { recursive: true });
for (const [id, color] of [
  ["ink", ink],
  ["ivory", ivory],
]) {
  await writeFile(
    "public/ligaki-" + id + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 152 26"><title>LIGAKI</title>' +
      mark(color) +
      "</svg>",
  );
}
const sheet = [];
for (const file of (await readdir("public/prints")).sort()) {
  const original = await readFile("public/prints/" + file, "utf8");
  const art = original.slice(
    original.indexOf(">") + 1,
    original.lastIndexOf("</svg>"),
  );
  const light = file === "echo.svg",
    headline = file === "ember.svg";
  const size = light ? 54 : 80;
  const wordWidth = light ? 96 : headline ? 79 : 72;
  const y = light ? 10 : headline ? 18 : 0;
  const wordY = light ? 70 : headline ? 4 : 85;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="4500" height="4500" viewBox="-2 -2 104 104"><title>LIGAKI — ${file.slice(0, -4)}</title><g transform="translate(${(100 - size) / 2} ${y}) scale(${size / 100})">${art}</g><g transform="translate(${(100 - wordWidth) / 2} ${wordY}) scale(${wordWidth / 152})">${mark(light ? ivory : ink)}</g></svg>`;
  await writeFile("public/branded/" + file, svg);
  const image = sharp(Buffer.from(svg));
  const i = sheet.length;
  sheet.push({
    input: await image
      .clone()
      .resize(240)
      .flatten({ background: light ? "#173324" : "#efe8da" })
      .png()
      .toBuffer(),
    left: (i % 4) * 260 + 10,
    top: Math.floor(i / 4) * 260 + 10,
  });
  await image
    .withMetadata({ density: 300 })
    .png()
    .toFile("branded-files/" + file.replace(".svg", ".png"));
}
await sharp({
  create: { width: 1040, height: 1040, channels: 3, background: "#efe8da" },
})
  .composite(sheet)
  .png()
  .toFile("branded-files/overview.png");
