import { NextResponse } from "next/server";
import { prisma } from "@bestwishes/db";
import { maybeSendOrderEmail, sendMidnightReminders } from "@/lib/email";
import { deleteFiles } from "@/lib/storage";
import { refreshWish, startVideo } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 300;

const DRAFT_TTL_MS = 48 * 60 * 60 * 1000;

/**
 * Runs every minute (vercel.json). Sends the midnight reminders and pending
 * emails, finishes videos, deletes unpaid drafts after 48h and videos after 30 days.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Time-critical, so first.
  const reminded = await sendMidnightReminders();

  // Paid videos must finish even if the buyer closed the page and a webhook was lost.
  const stuckSince = new Date(Date.now() - 10 * 60 * 1000);
  await prisma.wish.updateMany({
    where: { status: "PROCESSING", predictionId: null, updatedAt: { lt: stuckSince } },
    data: { status: "PENDING" },
  });
  const unfinished = await prisma.wish.findMany({
    where: { status: { in: ["PENDING", "PROCESSING"] }, order: { status: "PAID" } },
    orderBy: { updatedAt: "asc" },
    take: 10,
  });
  for (const w of unfinished) await (w.status === "PENDING" ? startVideo(w) : refreshWish(w));

  // Privacy: purge drafts nobody paid for.
  const stale = await prisma.wish.findMany({
    where: {
      status: "DRAFT",
      createdAt: { lt: new Date(Date.now() - DRAFT_TTL_MS) },
      // Leftovers of a paid order, or a cart untouched for 48h (never one that may still be paying).
      OR: [{ order: { status: "PAID" } }, { order: { updatedAt: { lt: new Date(Date.now() - DRAFT_TTL_MS) } } }],
    },
    select: { id: true, previewUrl: true },
    take: 200,
  });
  if (stale.length) {
    await deleteFiles(stale.map((w) => w.previewUrl));
    await prisma.wish.deleteMany({ where: { id: { in: stale.map((w) => w.id) } } });
  }

  // 30-day expiry: remove the files, keep the order record.
  const expired = await prisma.wish.findMany({
    where: { expiresAt: { lt: new Date() }, videoUrl: { not: null } },
    select: { id: true, videoUrl: true, previewUrl: true },
    take: 200,
  });
  if (expired.length) {
    const ids = expired.map((w) => w.id);
    await deleteFiles(expired.flatMap((w) => [w.videoUrl, w.previewUrl]));
    await prisma.wish.updateMany({ where: { id: { in: ids } }, data: { videoUrl: null, previewUrl: null } });
  }

  // Retry "videos are ready" emails that could not be sent earlier.
  const unsent = await prisma.order.findMany({
    where: { status: "PAID", emailSentAt: null, email: { not: null }, paidAt: { gt: new Date(Date.now() - DRAFT_TTL_MS) } },
    select: { id: true },
    take: 50,
  });
  for (const o of unsent) await maybeSendOrderEmail(o.id);

  return NextResponse.json({ reminded, purgedDrafts: stale.length, expired: expired.length });
}
