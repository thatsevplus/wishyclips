import { customAlphabet } from "nanoid";
import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@bestwishes/db";
import { MAX_MESSAGE_CHARS, MAX_VIDEOS } from "@bestwishes/shared";
import { SCENES, WISH_STYLES, createPreview } from "@bestwishes/video";
import { STORAGE } from "@/lib/storage";
import { MAX_PREVIEW_ATTEMPTS, REPLICATE_WEBHOOK_URL } from "@/lib/env";
import { hashIp, isPreviewRateLimited } from "@/lib/rate-limit";
import { serializeWish } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

const slugId = customAlphabet("23456789abcdefghjkmnpqrstuvwxyz", 10);
const MAX_PHOTO_BYTES = 4 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

const optionalText = (max: number) =>
  z.string().trim().max(max).optional().transform((v) => v || null);

const fieldsSchema = z.object({
  orderId: z.string().optional(),
  slug: z.string().optional(),
  position: z.coerce.number().int().min(1).max(MAX_VIDEOS).default(1),
  scene: z.enum(SCENES),
  style: z.enum(WISH_STYLES),
  fromName: z.string().trim().min(1, "Tell us who it's from").max(40),
  toName: optionalText(40),
  message: optionalText(MAX_MESSAGE_CHARS),
  consent: z.literal("true", { message: "Please confirm you may use these photos" }),
});

function readPhoto(value: FormDataEntryValue | null, label: string): File | null {
  if (!(value instanceof File) || value.size === 0) return null;
  if (!PHOTO_TYPES.includes(value.type)) throw new Error(`${label} must be a JPEG, PNG or WebP`);
  if (value.size > MAX_PHOTO_BYTES) throw new Error(`${label} is too large (max 4 MB)`);
  return value;
}

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/**
 * POST /api/wishes — create a draft wish (or update one via `slug`) and start
 * its free still preview. Multipart: photo1?, photo2?, scene, style, fromName,
 * toName?, message?, consent, orderId?, slug?, position.
 */
export async function POST(req: Request) {
  const form = await req.formData();
  const parsed = fieldsSchema.safeParse(
    Object.fromEntries([...form.entries()].filter(([, v]) => typeof v === "string")),
  );
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Invalid input");
  const input = parsed.data;

  let newPhotos: [File, File] | null = null;
  try {
    const p1 = readPhoto(form.get("photo1"), "First photo");
    const p2 = readPhoto(form.get("photo2"), "Second photo");
    if (p1 && p2) newPhotos = [p1, p2];
    else if (p1 || p2) return bad("Please add both photos");
  } catch (err) {
    return bad((err as Error).message);
  }

  // Fail early and clearly, before writing anything to the database.
  const missing = ["DATABASE_URL", "REPLICATE_API_TOKEN"].filter((k) => !process.env[k]);
  if (STORAGE === "none") missing.push("BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID");
  if (missing.length) {
    console.error(`[wishes] missing env: ${missing.join(", ")}`);
    const detail = process.env.NODE_ENV !== "production" ? ` Missing in .env.local: ${missing.join(", ")}` : "";
    return bad(`Previews aren't available right now.${detail}`, 503);
  }

  const ipHash = hashIp(req.headers);
  const existing = input.slug
    ? await prisma.wish.findUnique({ where: { slug: input.slug }, include: { order: true } })
    : null;

  if (input.slug && !existing) return bad("Wish not found", 404);
  if (existing) {
    if (existing.status !== "DRAFT" || existing.order.status === "PAID") return bad("This video is already paid for");
    if (existing.previewAttempts >= MAX_PREVIEW_ATTEMPTS) return bad("You've used all free previews for this video");
    if (!newPhotos) return bad("Add your two photos again to update the preview (we never keep them)");
  } else {
    if (!newPhotos) return bad("Add two face photos — one for each star of the show");
    if (await isPreviewRateLimited(ipHash)) {
      return bad("Whoa, party animal! Too many previews this hour. Try again a bit later.", 429);
    }
  }

  // Order: reuse the visitor's draft cart or start a new one.
  let orderId = existing?.orderId ?? null;
  if (!orderId && input.orderId) {
    const order = await prisma.order.findUnique({ where: { id: input.orderId } });
    if (order && order.status !== "PAID") orderId = order.id;
  }
  if (!orderId) orderId = (await prisma.order.create({ data: { ipHash } })).id;

  const slug = existing?.slug ?? slugId();
  // Both branches above guarantee fresh photos. They are passed to the model and never stored.
  const faces = newPhotos!;

  const data = {
    scene: input.scene,
    style: input.style,
    fromName: input.fromName,
    toName: input.toName,
    message: input.message,
    previewStatus: "PROCESSING" as const,
    error: null,
  };

  // Both limits are re-checked at write time, so parallel requests can't buy extra previews.
  if (existing) {
    const claim = await prisma.wish.updateMany({
      where: { id: existing.id, status: "DRAFT", previewAttempts: { lt: MAX_PREVIEW_ATTEMPTS } },
      data: { ...data, previewAttempts: { increment: 1 } },
    });
    if (claim.count === 0) return bad("You've used all free previews for this video");
  }
  let wish = existing
    ? await prisma.wish.findUniqueOrThrow({ where: { id: existing.id } })
    : await prisma.wish.create({
        data: { ...data, slug, orderId, position: input.position, ipHash, previewAttempts: 1 },
      });
  if (!existing && (await isPreviewRateLimited(ipHash, 1))) {
    await prisma.wish.delete({ where: { id: wish.id } });
    return bad("Whoa, party animal! Too many previews this hour. Try again a bit later.", 429);
  }

  try {
    const { prediction } = await createPreview({
      scene: input.scene,
      style: input.style,
      faces,
      webhookUrl: REPLICATE_WEBHOOK_URL,
    });
    wish = await prisma.wish.update({ where: { id: wish.id }, data: { previewPredictionId: prediction.id } });
  } catch (err) {
    console.error("[preview] create failed", err);
    wish = await prisma.wish.update({
      where: { id: wish.id },
      data: { previewStatus: "FAILED", error: (err as Error).message.slice(0, 1000) },
    });
    return NextResponse.json(
      { error: "Our preview elves are overloaded. Please try again.", orderId, wish: serializeWish(wish) },
      { status: 502 },
    );
  }

  return NextResponse.json({ orderId, wish: serializeWish(wish) }, { status: existing ? 200 : 201 });
}
