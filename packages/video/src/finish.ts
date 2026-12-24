import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);

/**
 * Turns a raw model clip into the final one: trimmed to `seconds`, with the
 * "Happy New Year" lettering fading in over the last two seconds.
 */
export async function finishClip(
  clip: Buffer,
  options: { ffmpeg: string; lettering: string; seconds: number; width?: number },
): Promise<Buffer> {
  const { ffmpeg, lettering, seconds, width = 720 } = options;
  const at = Math.max(0, seconds - 2.2).toFixed(2);
  const dir = await mkdtemp(path.join(tmpdir(), "wish-"));
  try {
    const input = path.join(dir, "in.mp4");
    const output = path.join(dir, "out.mp4");
    await writeFile(input, clip);
    await run(ffmpeg, [
      "-y", "-loglevel", "error",
      "-i", input,
      "-loop", "1", "-i", lettering,
      "-filter_complex",
      `[0:v]scale=${width}:-2[v];[1:v]scale=${width}:-1,format=rgba,fade=in:st=${at}:d=0.6:alpha=1[t];` +
        `[v][t]overlay=0:main_h*0.03:enable='gte(t,${at})':shortest=1`,
      "-t", String(seconds),
      "-c:v", "libx264", "-preset", "veryfast", "-crf", "23", "-pix_fmt", "yuv420p",
      "-c:a", "aac", "-b:a", "128k",
      "-movflags", "+faststart",
      output,
    ]);
    return await readFile(output);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

/** A small silent looping GIF of the clip, for chats where only GIFs play by themselves. */
export async function toGif(clip: Buffer, ffmpeg: string): Promise<Buffer> {
  const dir = await mkdtemp(path.join(tmpdir(), "gif-"));
  try {
    const input = path.join(dir, "in.mp4");
    const output = path.join(dir, "out.gif");
    await writeFile(input, clip);
    await run(ffmpeg, [
      "-y", "-loglevel", "error",
      "-i", input,
      "-filter_complex",
      "fps=10,scale=300:-2:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=bayer:bayer_scale=4",
      "-loop", "0",
      output,
    ]);
    return await readFile(output);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
