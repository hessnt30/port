// Builds web-sized WebP copies of the full-resolution story frames.
// Run: node scripts/story-frames.mjs
// Put new full-resolution PNGs in scripts/story-masters/<scene>/<n>.png and rerun.
import { mkdirSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";

const SOURCE = join(process.cwd(), "scripts", "story-masters");
const OUT = join(process.cwd(), "public", "story", "web");
const TIERS = { sm: 1024, lg: 1920 };

for (const dir of readdirSync(SOURCE)) {
  const from = join(SOURCE, dir);
  if (!statSync(from).isDirectory()) continue;
  for (const tier of Object.keys(TIERS)) {
    mkdirSync(join(OUT, tier, dir), { recursive: true });
  }
  for (const file of readdirSync(from)) {
    if (!file.toLowerCase().endsWith(".png")) continue;
    const name = file.replace(/\.png$/i, ".webp");
    for (const [tier, height] of Object.entries(TIERS)) {
      await sharp(join(from, file))
        .resize({ height, withoutEnlargement: true })
        .webp({ quality: 82, alphaQuality: 90, effort: 5 })
        .toFile(join(OUT, tier, dir, name));
    }
  }
  console.log(`Built ${dir}`);
}
