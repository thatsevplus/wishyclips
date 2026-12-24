import { prisma, type Wish } from "@bestwishes/db";
import { createVideo, firstOutputUrl, getPrediction, getVideo, type Prediction, type VideoState } from "@bestwishes/video";
import { maybeSendOrderEmail } from "./email";
import { deleteFiles, download, saveFile, toModelInput } from "./storage";
import { finishAndStore } from "./video";
import { LINK_TTL_DAYS, MAX_PREVIEW_ATTEMPTS, HIGGSFIELD_WEBHOOK_URL } from "./env";

export function isExpired(wish: Pick<Wish, "expiresAt">) {
  return !!wish.expiresAt && wish.expiresAt.getTime() < Date.now();
}

export function isVideoTerminal(wish: Pick<Wish, "status">) {
  return wish.status === "SUCCEEDED" || wish.status === "FAILED";
}

/** Public shape returned to the browser. Never leaks face photo URLs or ipHash. */
export function serializeWish(wish: Wish) {
  return {
    slug: wish.slug,
    position: wish.position,
    scene: wish.scene,
    style: wish.style,
    lettering: wish.lettering,
    fromName: wish.fromName,
    toName: wish.toName,
    message: wish.message,
    previewStatus: wish.previewStatus,
    previewUrl: isExpired(wish) ? null : wish.previewUrl,
    previewAttemptsLeft: Math.max(0, MAX_PREVIEW_ATTEMPTS - wish.previewAttempts),
    status: wish.status,
    canRedo: wish.status === "SUCCEEDED" && !wish.redoUsed && !isExpired(wish) && !!wish.previewUrl,
    videoUrl: isExpired(wish) ? null : wish.videoUrl,
    expiresAt: wish.expiresAt?.toISOString() ?? null,
    error:
      wish.status === "FAILED"
        ? "We couldn't make this video. Contact us and we'll fix it."
        : wish.previewStatus === "FAILED"
          ? "The preview didn't work. Try clearer, front-facing photos."
          : null,
  };
}

export type WishDTO = ReturnType<typeof serializeWish>;

// ─── Preview (Seedream still) ──────────────────────────────────────────────

export async function applyPreviewPrediction(wish: Wish, prediction: Prediction): Promise<Wish> {
  // Ignore results from an older preview attempt.
  if (wish.previewPredictionId !== prediction.id || wish.previewStatus !== "PROCESSING") return wish;

  if (prediction.status === "succeeded") {
    const src = firstOutputUrl(prediction.output);
    if (!src) return failPreview(wish, "No image output");
    const still = await download(src);
    const url = await saveFile(still.data, still.type, "previews", wish.slug);
    const old = wish.previewUrl;
    const updated = await prisma.wish.update({
      where: { id: wish.id },
      data: { previewStatus: "READY", previewUrl: url },
    });
    if (old && old !== url) await deleteFiles([old]);
    return updated;
  }
  if (prediction.status === "failed" || prediction.status === "canceled") {
    return failPreview(wish, String(prediction.error ?? prediction.status));
  }
  return wish;
}

async function failPreview(wish: Wish, error: string) {
  console.error(`[preview] ${wish.slug} failed: ${error}`);
  return prisma.wish.update({ where: { id: wish.id }, data: { previewStatus: "FAILED", error: error.slice(0, 1000) } });
}

// ─── Video (Muse) ──────────────────────────────────────────────────────

/** Called once an order is paid. Animates the approved preview still. */
export async function startVideo(wish: Wish): Promise<Wish> {
  if (wish.status !== "PENDING" || !wish.previewUrl) return wish;
  // Claim first: the webhook, the success page and the cron may all try, and each generation costs money.
  const claim = await prisma.wish.updateMany({
    where: { id: wish.id, status: "PENDING" },
    data: { status: "PROCESSING", predictionId: null },
  });
  if (claim.count === 0) return wish;
  try {
    const { id, prompt } = await createVideo({
      scene: wish.scene,
      style: wish.style,
      firstFrame: await toModelInput(wish.previewUrl),
      webhookUrl: HIGGSFIELD_WEBHOOK_URL,
    });
    const updated = await prisma.wish.update({
      where: { id: wish.id },
      data: { predictionId: id, prompt },
    });
    return updated;
  } catch (err) {
    return failVideo(wish, (err as Error).message);
  }
}

/**
 * One free re-generation per paid video, from the same approved preview.
 * The current video stays in place until the new one is ready, and survives a failed redo.
 */
export async function redoVideo(wishId: string): Promise<boolean> {
  // Claim first, so two clicks never pay for two generations.
  const claim = await prisma.wish.updateMany({
    where: { id: wishId, status: "SUCCEEDED", redoUsed: false, previewUrl: { not: null } },
    data: { status: "PENDING", redoUsed: true, predictionId: null },
  });
  if (claim.count === 0) return false;
  await startVideo((await prisma.wish.findUniqueOrThrow({ where: { id: wishId } })));
  return true;
}

export async function applyVideoState(wish: Wish, video: VideoState): Promise<Wish> {
  if (isVideoTerminal(wish)) return wish;

  if (video.status === "completed") {
    if (!video.url) return failVideo(wish, "Request completed without a video output");
    // The model's copy is temporary, so keep our own for share links.
    const url = await finishAndStore(video.url, wish.slug, wish.lettering);
    const previous = wish.videoUrl;
    const res = await prisma.wish.updateMany({
      where: { id: wish.id, status: "PROCESSING" },
      data: {
        status: "SUCCEEDED",
        videoUrl: url,
        completedAt: new Date(),
        expiresAt: new Date(Date.now() + LINK_TTL_DAYS * 24 * 60 * 60 * 1000),
      },
    });
    if (res.count === 0) {
      // Someone else finished it first: drop our copy unless it is the same file.
      const current = await prisma.wish.findUnique({ where: { id: wish.id }, select: { videoUrl: true } });
      if (current?.videoUrl !== url) await deleteFiles([url]);
    } else {
      if (previous && previous !== url) await deleteFiles([previous]);
      await maybeSendOrderEmail(wish.orderId);
    }
    return (await prisma.wish.findUnique({ where: { id: wish.id } }))!;
  }
  if (video.status === "failed" || video.status === "nsfw" || video.status === "canceled") {
    return failVideo(wish, video.error ?? video.status);
  }
  return wish;
}

async function failVideo(wish: Wish, error: string) {
  console.error(`[video] ${wish.slug} failed: ${error}`);
  // A failed redo keeps the first video and gives the redo back.
  if (wish.videoUrl) {
    return prisma.wish.update({
      where: { id: wish.id },
      data: { status: "SUCCEEDED", redoUsed: false, error: error.slice(0, 1000) },
    });
  }
  const updated = await prisma.wish.update({
    where: { id: wish.id },
    data: { status: "FAILED", error: error.slice(0, 1000), completedAt: new Date() },
  });
  await maybeSendOrderEmail(wish.orderId);
  return updated;
}

/** Pull the latest state from the providers (local dev, or late webhooks). */
export async function refreshWish(wish: Wish): Promise<Wish> {
  try {
    if (wish.previewStatus === "PROCESSING" && wish.previewPredictionId) {
      wish = await applyPreviewPrediction(wish, await getPrediction(wish.previewPredictionId));
    }
    if (wish.status === "PROCESSING" && wish.predictionId) {
      wish = await applyVideoState(wish, await getVideo(wish.predictionId));
    }
  } catch (err) {
    console.error(`[wishes] refresh ${wish.slug} failed`, err);
  }
  return wish;
}

/** Replicate webhook: preview stills. */
export async function handleReplicatePrediction(prediction: Prediction) {
  const wish = await prisma.wish.findUnique({ where: { previewPredictionId: prediction.id } });
  return wish ? applyPreviewPrediction(wish, prediction) : null;
}

/** Higgsfield webhook: only a nudge. The state is re-read from their API, never from the request. */
export async function handleVideoNotification(requestId: string) {
  const wish = await prisma.wish.findUnique({ where: { predictionId: requestId } });
  return wish ? refreshWish(wish) : null;
}
