/**
 * One-off, PAID: animates each vibe still in apps/web/public/demo into a 4s clip
 * with the same model, prompt and lettering customers get. Needs HIGGSFIELD_API_KEY
 * and ffmpeg on the PATH.
 *
 *   pnpm --filter @bestwishes/video gen:demo-videos          # only missing files
 *   pnpm --filter @bestwishes/video gen:demo-videos goofy    # just one vibe
 *   pnpm --filter @bestwishes/video gen:demo-videos --force  # regenerate (paid again)
 */
import { existsSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { config } from "dotenv";
import { finishClip } from "../src/finish";
import type { SceneKey } from "../src/scenes";
import { STYLE_LIST, type WishStyleKey } from "../src/styles";
import { createVideo, getVideo } from "../src/higgsfield";

const root = path.resolve(import.meta.dirname, "../../..");
config({ path: [path.join(root, ".env.local"), path.join(root, ".env")], quiet: true });

const dir = path.join(root, "apps/web/public/demo");
const force = process.argv.includes("--force");
const only = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const SECONDS = 4;
const slug = (k: WishStyleKey) => k.toLowerCase().replace("_", "-");

// Must match the scene of each still (see generate-demo-images.ts).
const SCENE: Record<WishStyleKey, SceneKey> = {
  UNHINGED: "NEW_YORK",
  GOOFY: "PARIS",
  WARM: "ALPINE_CHALET",
  CINEMATIC: "SYDNEY",
  DAMN_SERIOUS: "TROPICAL_BEACH",
};

const results = await Promise.allSettled(
  STYLE_LIST.filter((s) => !only.length || only.includes(slug(s.key))).map(async (style) => {
    const name = slug(style.key);
    const out = path.join(dir, `${name}.mp4`);
    if (existsSync(out) && !force) return console.log(`✓ ${name}.mp4 exists, skipping`);

    const still = await readFile(path.join(dir, `${name}.jpg`));
    const { id } = await createVideo({
      scene: SCENE[style.key],
      style: style.key,
      seconds: SECONDS,
      firstFrame: new Blob([new Uint8Array(still)], { type: "image/jpeg" }),
    });
    console.log(`… ${name} (${id})`);
    let video = await getVideo(id);
    while (video.status === "queued" || video.status === "in_progress") {
      await new Promise((resolve) => setTimeout(resolve, 6000));
      video = await getVideo(id);
    }
    if (!video.url) throw new Error(`${name}: ${video.error ?? video.status}`);

    const clip = await finishClip(Buffer.from(await (await fetch(video.url)).arrayBuffer()), {
      ffmpeg: "ffmpeg",
      lettering: path.join(root, "apps/web/assets/new-year-lettering.png"),
      seconds: SECONDS,
      width: 480,
    });
    await writeFile(out, clip);
    console.log(`✓ ${name}.mp4`);
  }),
);
for (const r of results) if (r.status === "rejected") console.error("✗", String((r.reason as Error).message).slice(0, 300));
