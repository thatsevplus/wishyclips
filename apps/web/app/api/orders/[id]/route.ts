import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@bestwishes/db";
import { MAX_MESSAGE_CHARS, isValidTimeZone, newYearMidnight } from "@bestwishes/shared";
import { getOrderView } from "@/lib/orders";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET /api/orders/:id — every video of the order, refreshed from Higgsfield. */
export async function GET(_req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  const order = await getOrderView(id, true);
  if (!order) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ order }, { headers: { "Cache-Control": "no-store" } });
}

const patchSchema = z.object({
  timezone: z.string().refine(isValidTimeZone, "Unknown timezone").optional(),
  reminders: z.boolean().optional(),
  message: z.object({ slug: z.string(), text: z.string().trim().max(MAX_MESSAGE_CHARS) }).optional(),
});

/** PATCH /api/orders/:id — the buyer's reminder settings and share messages. Only they know the order id. */
export async function PATCH(req: Request, ctx: RouteContext<"/api/orders/[id]">) {
  const { id } = await ctx.params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.status !== "PAID") return NextResponse.json({ error: "Not found" }, { status: 404 });

  const { timezone, reminders, message } = parsed.data;
  if (message) {
    await prisma.wish.updateMany({ where: { orderId: id, slug: message.slug }, data: { message: message.text || null } });
  }
  const moved = timezone && timezone !== order.timezone;
  await prisma.order.update({
    where: { id },
    data: {
      ...(reminders !== undefined && { remindersOff: !reminders }),
      // A new timezone means a new midnight, so both reminders are due again.
      ...(moved && { timezone, midnightAt: newYearMidnight(timezone), reminderEarlyAt: null, reminderFinalAt: null }),
    },
  });
  return NextResponse.json({ ok: true });
}
