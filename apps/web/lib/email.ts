import { Resend } from "resend";
import { prisma } from "@bestwishes/db";
import { shareText, whatsappUrl } from "@bestwishes/shared";
import { orderEmail, reminderEmail } from "./email-template";
import { APP_URL, wishUrl } from "./env";

const longDate = (d: Date) => new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(d);

async function sendMail(key: string, to: string, mail: { subject: string; html: string; text: string }, idempotencyKey: string) {
  const from = process.env.EMAIL_FROM || "Wishy Team <onboarding@resend.dev>";
  const replyTo = process.env.EMAIL_FROM ? (from.match(/<([^>]+)>/)?.[1] ?? from) : undefined;
  const { error } = await new Resend(key).emails.send({ from, to, replyTo, ...mail }, { idempotencyKey });
  if (error) throw new Error(error.message);
}

/**
 * Sends the "your videos are ready" email once every paid video of the order is
 * finished. Safe to call repeatedly: only one caller claims the send, and a
 * failed send is released so the cron can retry.
 */
export async function maybeSendOrderEmail(orderId: string): Promise<void> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return;

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { wishes: { where: { status: { not: "DRAFT" } }, orderBy: { position: "asc" } } },
  });
  if (!order?.email || order.status !== "PAID" || order.emailSentAt) return;
  if (order.wishes.some((w) => w.status !== "SUCCEEDED" && w.status !== "FAILED")) return;
  const ready = order.wishes.filter((w) => w.status === "SUCCEEDED" && w.expiresAt);
  if (ready.length === 0) return;

  const claim = await prisma.order.updateMany({ where: { id: orderId, emailSentAt: null }, data: { emailSentAt: new Date() } });
  if (claim.count === 0) return;

  const until = longDate(new Date(Math.min(...ready.map((w) => w.expiresAt!.getTime()))));
  const mail = orderEmail({
    name: ready[0]!.fromName,
    videos: ready.map((w) => ({
      label: ready.length > 1 ? `Watch video ${w.position}${w.toName ? ` for ${w.toName}` : ""}` : "Watch and share your video",
      url: wishUrl(w.slug),
    })),
    until,
    failed: order.wishes.length - ready.length,
    appUrl: APP_URL,
  });
  try {
    await sendMail(key, order.email, mail, `order-ready/${orderId}`);
  } catch (err) {
    console.error("[email] send failed", err);
    await prisma.order.update({ where: { id: orderId }, data: { emailSentAt: null } });
  }
}

const MINUTE = 60 * 1000;
/** How long before (or after) midnight each reminder may go out. */
const WINDOWS = {
  early: { field: "reminderEarlyAt", from: -120 * MINUTE, to: -60 * MINUTE },
  final: { field: "reminderFinalAt", from: -10 * MINUTE, to: 30 * MINUTE },
} as const;

/** New Year's Eve: 2 hours and 10 minutes before the buyer's midnight. Called every minute. */
export async function sendMidnightReminders(now = new Date()): Promise<number> {
  const key = process.env.RESEND_API_KEY;
  if (!key) return 0;
  let sent = 0;

  // The last call is the urgent one.
  for (const kind of ["final", "early"] as const) {
    const { field, from, to } = WINDOWS[kind];
    const due = await prisma.order.findMany({
      where: {
        status: "PAID",
        remindersOff: false,
        email: { not: null },
        [field]: null,
        // from <= now - midnight < to
        midnightAt: { gt: new Date(now.getTime() - to), lte: new Date(now.getTime() - from) },
        wishes: { some: { status: "SUCCEEDED", expiresAt: { gt: now } } },
      },
      include: { wishes: { where: { status: "SUCCEEDED", expiresAt: { gt: now } }, orderBy: { position: "asc" } } },
      take: 300,
    });

    for (const order of due) {
      // Claim first so overlapping runs never send twice.
      const claim = await prisma.order.updateMany({ where: { id: order.id, [field]: null }, data: { [field]: now } });
      if (claim.count === 0) continue;
      const mail = reminderEmail({
        name: order.wishes[0]!.fromName,
        kind,
        appUrl: APP_URL,
        orderUrl: `${APP_URL}/order/${order.id}`,
        videos: order.wishes.map((w) => {
          const url = wishUrl(w.slug);
          return {
            label: w.toName ? `the video for ${w.toName}` : order.wishes.length > 1 ? `video ${w.position}` : "your video",
            url,
            whatsapp: whatsappUrl(shareText({ message: w.message, fromName: w.fromName, toName: w.toName, url })),
          };
        }),
      });
      try {
        await sendMail(key, order.email!, mail, `reminder-${kind}/${order.id}/${order.midnightAt!.getTime()}`);
        sent++;
      } catch (err) {
        console.error(`[email] ${kind} reminder failed`, err);
        await prisma.order.update({ where: { id: order.id }, data: { [field]: null } });
      }
      // Stay under Resend's per-second limit when many share a midnight.
      await new Promise((resolve) => setTimeout(resolve, 220));
    }
  }
  return sent;
}
