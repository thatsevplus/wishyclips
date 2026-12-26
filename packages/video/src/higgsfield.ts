/**
 * Both generations run through the Higgsfield API: the free preview still (Seedream)
 * and the paid video (Kling 4.5, which also generates the sound and the "Happy New Year!" voices).
 */
import { buildPreviewPrompt, buildVideoPrompt } from "./prompts";
import type { SceneKey } from "./scenes";
import type { WishStyleKey } from "./styles";

export const VIDEO_DURATION_SECONDS = 5;

const API = "https://api.higgsfield.ai";
const videoModel = () => process.env.VIDEO_MODEL ?? "kling-video/v4.5-preview/image-to-video";
/** Muse takes reference images (@Image1); Kling takes the still as its first frame. */
const isMuse = (model: string) => model.startsWith("meta/muse");
const previewModel = () => process.env.HIGGSFIELD_PREVIEW_MODEL ?? "bytedance/seedream/v5.0/pro/edit";

/**
 * Authenticated JSON call. A throttled request (429) was not accepted, so it is
 * safe to send again: a 3 or 5 video bundle starts them all at once.
 */
async function call<T>(url: string, body?: unknown): Promise<T> {
  const key = process.env.HIGGSFIELD_API_KEY;
  if (!key) throw new Error("HIGGSFIELD_API_KEY is not set");
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, {
      method: body ? "POST" : "GET",
      headers: { Authorization: `Key ${key}`, ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
    });
    if (res.ok) return (await res.json()) as T;
    if (res.status !== 429 || attempt >= 5) {
      throw new Error(`Higgsfield ${res.status}: ${(await res.text()).slice(0, 300)}`);
    }
    await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
  }
}

/**
 * The API only takes http(s) URLs, so face photos and local stills go through
 * Higgsfield's temporary storage.
 */
async function uploadImage(file: Blob): Promise<string> {
  const upload = await call<{ public_url: string; upload_url: string; upload_headers: Record<string, string> }>(
    `${API}/files/generate-upload-url`,
    { content_type: file.type },
  );
  // Pre-signed URL: our credentials must not be sent to it.
  const res = await fetch(upload.upload_url, { method: "PUT", headers: upload.upload_headers, body: file });
  if (!res.ok) throw new Error(`Higgsfield upload failed (${res.status})`);
  return upload.public_url;
}

async function submit(model: string, body: unknown, webhookUrl?: string) {
  const hook = webhookUrl ? `?hf_webhook=${encodeURIComponent(webhookUrl)}` : "";
  const { request_id } = await call<{ request_id: string }>(`${API}/${model}${hook}`, body);
  return request_id;
}

/** Step 1 (free): a still image of the two faces in the chosen scene. */
export async function createPreview(input: {
  scene: SceneKey;
  style: WishStyleKey;
  /** The two face photos. Never stored by us. */
  faces: [Blob, Blob];
  webhookUrl?: string;
}) {
  const prompt = buildPreviewPrompt(input);
  const image_urls = await Promise.all(input.faces.map(uploadImage));
  const id = await submit(previewModel(), { prompt, image_urls, resolution: "1.5k", aspect_ratio: "9:16" }, input.webhookUrl);
  return { id, prompt };
}

/** One-off artwork for the site (scripts/): text to image, waits for the result. */
export async function generateImage(prompt: string, aspectRatio: "9:16" | "3:4"): Promise<Buffer> {
  const id = await submit("bytedance/seedream/v5.0/pro/text-to-image", { prompt, resolution: "1.5k", aspect_ratio: aspectRatio });
  for (;;) {
    await new Promise((resolve) => setTimeout(resolve, 3000));
    const state = await getRequest(id);
    if (state.status === "queued" || state.status === "in_progress") continue;
    if (!state.imageUrl) throw new Error(state.error ?? `Image ${state.status}`);
    return Buffer.from(await (await fetch(state.imageUrl)).arrayBuffer());
  }
}

/** Step 2 (paid): animate the approved still. Trim and lettering come after (finish.ts). */
export async function createVideo(input: {
  scene: SceneKey;
  style: WishStyleKey;
  /** Approved preview: a public URL, or the file itself when stored locally. */
  firstFrame: string | Blob;
  /** Final clip length. Customers get 5s; the hero examples use 4s. */
  seconds?: number;
  webhookUrl?: string;
}) {
  const model = videoModel();
  const muse = isMuse(model);
  const prompt = buildVideoPrompt({ ...input, firstFrameRef: muse ? "@Image1" : "the first frame" });
  const image = typeof input.firstFrame === "string" ? input.firstFrame : await uploadImage(input.firstFrame);
  const seconds = Math.ceil(input.seconds ?? VIDEO_DURATION_SECONDS);
  const body = muse
    ? // Whole seconds, 4 minimum.
      { prompt, image_urls: [image], duration: Math.max(4, seconds), resolution: "720p", aspect_ratio: "9:16" }
    : // Kling: the 9:16 still sets the aspect ratio; 480p or 1080p only; sound is always generated.
      { prompt, image_url: image, duration: Math.max(3, seconds), resolution: "1080p" };
  const id = await submit(model, body, input.webhookUrl);
  return { id, prompt };
}

export interface RequestState {
  status: "queued" | "in_progress" | "completed" | "failed" | "nsfw" | "canceled";
  videoUrl: string | null;
  imageUrl: string | null;
  error: string | null;
}

export async function getRequest(id: string): Promise<RequestState> {
  const r = await call<{ status: RequestState["status"]; video?: { url?: string }; images?: { url?: string }[]; error?: unknown }>(
    `${API}/requests/${encodeURIComponent(id)}/status`,
  );
  return {
    status: r.status,
    videoUrl: r.video?.url ?? null,
    imageUrl: r.images?.[0]?.url ?? null,
    error: r.error ? String(r.error) : null,
  };
}
