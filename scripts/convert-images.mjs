// One-off: converts the Stitch export in ./materials into web-ready assets.
// Usage: npm run images   (safe to re-run; materials/ can be deleted afterwards)
import { readdir, mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SRC = "materials/stitch_vietnamese_goat_healing_tarot";
const CARDS_OUT = "public/cards";

await mkdir(CARDS_OUT, { recursive: true });
await mkdir("src/data", { recursive: true });

const dirs = (await readdir(SRC, { withFileTypes: true })).filter((d) => d.isDirectory());

const toWebp = (input, output, width) =>
  sharp(input).resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(output);

let count = 0;
for (const d of dirs) {
  const m = d.name.match(/^(\d{2})_/);
  const screen = path.join(SRC, d.name, "screen.jpeg");
  if (m) {
    await toWebp(screen, path.join(CARDS_OUT, `${m[1]}.webp`), 640);
    count++;
  } else if (d.name === "back") {
    await toWebp(screen, path.join(CARDS_OUT, "back.webp"), 640);
  }
}

await copyFile("materials/tarot.json", "src/data/tarot.json");

console.log(`Converted ${count} card faces + back. Copied tarot.json.`);
