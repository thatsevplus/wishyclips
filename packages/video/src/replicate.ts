import Replicate, { type Prediction, validateWebhook } from "replicate";
import { buildPreviewPrompt } from "./prompts";
import type { SceneKey } from "./scenes";
import type { WishStyleKey } from "./styles";

let client: Replicate | undefined;

export function getReplicate(): Replicate {
  if (!client) {
    const auth = process.env.REPLICATE_API_TOKEN;
    if (!auth) throw new Error("REPLICATE_API_TOKEN is not set");
    client = new Replicate({ auth, useFileOutput: false });
  }
  return client;
}

type ModelId = `${string}/${string}`;
const previewModel = () => (process.env.PREVIEW_MODEL ?? "bytedance/seedream-4.5") as ModelId;

function webhookOptions(webhookUrl?: string) {
  return webhookUrl ? { webhook: webhookUrl, webhook_events_filter: ["completed" as const] } : {};
}

/**
 * Inline a file in the request itself, so it is never uploaded to any file
 * storage (API prediction data is auto-deleted by Replicate).
 * Not using the client's "data-uri" strategy: it is broken in replicate@1.4.
 */
async function toDataUri(file: Blob) {
  return `data:${file.type};base64,${Buffer.from(await file.arrayBuffer()).toString("base64")}`;
}

/**
 * Replicate throttles bursts of requests.
 * A throttled request was not accepted, so it is safe to send again.
 */
async function createPrediction(options: Parameters<Replicate["predictions"]["create"]>[0]) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await getReplicate().predictions.create(options);
    } catch (err) {
      const throttled = (err as { response?: { status?: number } }).response?.status === 429;
      if (!throttled || attempt >= 5) throw err;
      await new Promise((resolve) => setTimeout(resolve, 2000 * (attempt + 1)));
    }
  }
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
  const prediction = await createPrediction({
    model: previewModel(),
    input: {
      prompt,
      image_input: await Promise.all(input.faces.map(toDataUri)),
      aspect_ratio: process.env.PREVIEW_ASPECT_RATIO ?? "9:16",
      size: process.env.PREVIEW_SIZE ?? "2K",
      max_images: 1,
      sequential_image_generation: "disabled",
    },
    ...webhookOptions(input.webhookUrl),
  });
  return { prediction, prompt };
}

export async function getPrediction(id: string): Promise<Prediction> {
  return getReplicate().predictions.get(id);
}

/** Models return a URI or an array of URIs. */
export function firstOutputUrl(output: unknown): string | null {
  if (typeof output === "string") return output;
  if (Array.isArray(output) && typeof output[0] === "string") return output[0];
  return null;
}

/** Verifies a Replicate webhook signature. Pass the raw body text. */
export async function verifyReplicateWebhook(request: {
  id: string | null;
  timestamp: string | null;
  signature: string | null;
  body: string;
}): Promise<boolean> {
  const secret = process.env.REPLICATE_WEBHOOK_SECRET;
  if (!secret) throw new Error("REPLICATE_WEBHOOK_SECRET is not set");
  if (!request.id || !request.timestamp || !request.signature) return false;
  return validateWebhook({ ...request, id: request.id, timestamp: request.timestamp, signature: request.signature, secret });
}

export type { Prediction };
