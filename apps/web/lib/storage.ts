import { randomBytes } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

/**
 * Where previews and videos live:
 *  - BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID set → Vercel Blob (production)
 *  - no token, not production  → disk, in apps/web/.local-storage
 * Face photos are never stored.
 */
export const STORAGE: "blob" | "local" | "none" = process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  ? "blob"
  : process.env.NODE_ENV !== "production"
    ? "local"
    : "none";

export const LOCAL_URL_PREFIX = "/api/files/";
const LOCAL_ROOT = path.join(process.cwd(), ".local-storage");

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".mp4": "video/mp4",
};
export const mimeFor = (file: string) => MIME[path.extname(file)] ?? "application/octet-stream";

/** Resolves a storage key to a path inside LOCAL_ROOT (null if it tries to escape). */
export function localPath(key: string): string | null {
  const full = path.resolve(LOCAL_ROOT, key);
  return full.startsWith(LOCAL_ROOT + path.sep) ? full : null;
}

/** Download a (short-lived) model output. */
export async function download(sourceUrl: string) {
  const res = await fetch(sourceUrl);
  if (!res.ok) throw new Error(`Could not download output (${res.status})`);
  return { data: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") ?? "" };
}

/** Save to our own storage. Returns the file's URL. */
export async function saveFile(data: Buffer, type: string, folder: "previews" | "videos", name: string) {
  const ext = folder === "videos" ? ".mp4" : type.includes("png") ? ".png" : type.includes("webp") ? ".webp" : ".jpg";
  // Unguessable file name: knowing the share slug is not enough to guess the file URL.
  const key = `${folder}/${name}-${randomBytes(9).toString("hex")}${ext}`;

  if (STORAGE === "blob") {
    const blob = await put(key, data, { access: "public", contentType: mimeFor(key), cacheControlMaxAge: 60 * 60 * 24 * 30 });
    return blob.url;
  }
  if (STORAGE === "local") {
    const file = localPath(key)!;
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, data);
    return `${LOCAL_URL_PREFIX}${key}`;
  }
  throw new Error("No storage configured (connect a Vercel Blob store)");
}

/** What to hand to the video model: public URLs as-is, local files as their contents. */
export async function toModelInput(url: string): Promise<string | Blob> {
  if (!url.startsWith(LOCAL_URL_PREFIX)) return url;
  const file = localPath(url.slice(LOCAL_URL_PREFIX.length));
  if (!file) throw new Error("Invalid file path");
  return new Blob([new Uint8Array(await readFile(file))], { type: mimeFor(file) });
}

export async function deleteFiles(urls: (string | null | undefined)[]) {
  const list = urls.filter((u): u is string => !!u);
  const local = list.filter((u) => u.startsWith(LOCAL_URL_PREFIX));
  const remote = list.filter((u) => !u.startsWith(LOCAL_URL_PREFIX));
  for (const url of local) {
    const file = localPath(url.slice(LOCAL_URL_PREFIX.length));
    if (file) await unlink(file).catch(() => {});
  }
  if (remote.length) await del(remote).catch((err) => console.error("[storage] delete failed", err));
}
