/**
 * One-off: generates the 5 scene background pictures with Seedream and saves
 * them into apps/web/public/scenes/. Needs REPLICATE_API_TOKEN in the root .env.local.
 *
 *   pnpm --filter @bestwishes/video gen:scenes          # only missing files
 *   pnpm --filter @bestwishes/video gen:scenes --force  # regenerate all
 *   pnpm --filter @bestwishes/video gen:scenes --resize # only re-compress existing files
 */
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import sharp from "sharp";
import { SCENE_LIST } from "../src/scenes";
import { firstOutputUrl, getReplicate } from "../src/replicate";

const root = path.resolve(import.meta.dirname, "../../..");
config({ path: [path.join(root, ".env.local"), path.join(root, ".env")], quiet: true });

const outDir = path.join(root, "apps/web/public");
const force = process.argv.includes("--force");
const resizeOnly = process.argv.includes("--resize");

/** Card backgrounds don't need 2K: 720px wide, ~80 KB. */
async function optimize(input: Buffer, file: string) {
  const out = await sharp(input).resize({ width: 720, withoutEnlargement: true }).jpeg({ quality: 74, mozjpeg: true }).toBuffer();
  await writeFile(file, out);
  return out.length;
}
const model = (process.env.PREVIEW_MODEL ?? "bytedance/seedream-4.5") as `${string}/${string}`;

await mkdir(path.join(outDir, "scenes"), { recursive: true });

for (const scene of SCENE_LIST) {
  const file = path.join(outDir, scene.image);
  if (resizeOnly) {
    if (existsSync(file)) console.log(`✓ ${scene.image} ${Math.round((await optimize(await readFile(file), file)) / 1024)} KB`);
    continue;
  }
  if (existsSync(file) && !force) {
    console.log(`✓ ${scene.image} exists, skipping`);
    continue;
  }
  console.log(`… ${scene.label}`);
  const output = await getReplicate().run(model, {
    input: {
      prompt: `${scene.imagePrompt}. Cinematic wide establishing shot, no people, no text, rich midnight-blue and gold tones, photorealistic.`,
      aspect_ratio: "3:4",
      size: "2K",
      max_images: 1,
      sequential_image_generation: "disabled",
    },
  });
  const url = firstOutputUrl(output);
  if (!url) throw new Error(`No output for ${scene.key}`);
  const res = await fetch(url);
  const size = await optimize(Buffer.from(await res.arrayBuffer()), file);
  console.log(`✓ ${scene.image} ${Math.round(size / 1024)} KB`);
}
