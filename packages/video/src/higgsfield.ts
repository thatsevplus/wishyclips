/** Paid videos: Meta's Muse Video, run through the Higgsfield API. */
import { buildVideoPrompt } from "./prompts";
import type { SceneKey } from "./scenes";
import type { WishStyleKey } from "./styles";

export const VIDEO_DURATION_SECONDS = 5;

const API = "https://api.higgsfield.ai";
const videoModel = () => process.env.VIDEO_MODEL ?? "meta/muse-video-2.0/reference-to-video";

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

/** A still kept on local disk has no public URL: put it in Higgsfield's temporary storage. */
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
  const prompt = buildVideoPrompt(input);
  const image = typeof input.firstFrame === "string" ? input.firstFrame : await uploadImage(input.firstFrame);
  const hook = input.webhookUrl ? `?hf_webhook=${encodeURIComponent(input.webhookUrl)}` : "";
  const { request_id } = await call<{ request_id: string }>(`${API}/${videoModel()}${hook}`, {
    prompt,
    image_urls: [image],
    // Whole seconds, 4 minimum.
    duration: Math.max(4, Math.ceil(input.seconds ?? VIDEO_DURATION_SECONDS)),
    resolution: "720p",
    aspect_ratio: "9:16",
  });
  return { id: request_id, prompt };
}

export interface VideoState {
  status: "queued" | "in_progress" | "completed" | "failed" | "nsfw" | "canceled";
  url: string | null;
  error: string | null;
}

export async function getVideo(id: string): Promise<VideoState> {
  const r = await call<{ status: VideoState["status"]; video?: { url?: string }; error?: unknown }>(
    `${API}/requests/${encodeURIComponent(id)}/status`,
  );
  return { status: r.status, url: r.video?.url ?? null, error: r.error ? String(r.error) : null };
}
