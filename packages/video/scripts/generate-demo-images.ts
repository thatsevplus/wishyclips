/**
 * One-off: generates one example still per vibe (fictional people) for the hero
 * carousel, into apps/web/public/demo/. Needs HIGGSFIELD_API_KEY.
 *
 *   pnpm --filter @bestwishes/video gen:demos          # only missing files
 *   pnpm --filter @bestwishes/video gen:demos --force  # regenerate all
 */
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import sharp from "sharp";
import { SCENE_DEFS, type SceneKey } from "../src/scenes";
import { STYLE_LIST, type WishStyleKey } from "../src/styles";
import { generateImage } from "../src/higgsfield";

const root = path.resolve(import.meta.dirname, "../../..");
config({ path: [path.join(root, ".env.local"), path.join(root, ".env")], quiet: true });

const outDir = path.join(root, "apps/web/public/demo");
const force = process.argv.includes("--force");

const CAST: Record<WishStyleKey, { people: string; scene: SceneKey }> = {
  UNHINGED: { people: "two adult friends in their twenties", scene: "NEW_YORK" },
  GOOFY: { people: "an adult couple in their thirties", scene: "PARIS" },
  WARM: { people: "a couple in their sixties", scene: "ALPINE_CHALET" },
  CINEMATIC: { people: "two stylish adults in their thirties", scene: "SYDNEY" },
  DAMN_SERIOUS: { people: "two middle-aged adult colleagues", scene: "TROPICAL_BEACH" },
};

await mkdir(outDir, { recursive: true });

for (const style of STYLE_LIST) {
  const name = `${style.key.toLowerCase().replace("_", "-")}.jpg`;
  const file = path.join(outDir, name);
  if (existsSync(file) && !force) {
    console.log(`✓ ${name} exists, skipping`);
    continue;
  }
  console.log(`… ${style.label}`);
  const { people, scene } = CAST[style.key];
  const image = await generateImage(
    `Photorealistic vertical photo of ${people} (fictional people) celebrating New Year's Eve, both looking at the camera. They are ${SCENE_DEFS[scene].setting}. They are ${style.look}. Cinematic lighting, rich gold and midnight-blue color grade, no text, no watermark.`,
    "9:16",
  );
  const out = await sharp(image).resize({ width: 640 }).jpeg({ quality: 76, mozjpeg: true }).toFile(file);
  console.log(`✓ ${name} ${Math.round(out.size / 1024)} KB`);
}
