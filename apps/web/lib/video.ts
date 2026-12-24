import path from "node:path";
import ffmpeg from "ffmpeg-static";
import { VIDEO_DURATION_SECONDS } from "@bestwishes/video";
import { finishClip } from "@bestwishes/video/finish";
import { LETTERING_DEFS, toLettering } from "@bestwishes/shared";
import { download, saveFile } from "./storage";

const running = new Map<string, Promise<string>>();

/** Raw model output → trimmed, lettered MP4 in our storage. One encode per wish at a time. */
export function finishAndStore(sourceUrl: string, slug: string, lettering: string): Promise<string> {
  let job = running.get(slug);
  if (!job) {
    job = (async () => {
      const { data } = await download(sourceUrl);
      const clip = await finishClip(data, {
        ffmpeg: ffmpeg!,
        lettering: path.join(process.cwd(), "public", LETTERING_DEFS[toLettering(lettering)].image),
        seconds: VIDEO_DURATION_SECONDS,
      });
      return saveFile(clip, "video/mp4", "videos", slug);
    })().finally(() => running.delete(slug));
    running.set(slug, job);
  }
  return job;
}
