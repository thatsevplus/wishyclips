import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@bestwishes/db";
import { isExpired, redoVideo } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({ orderId: z.string().min(1) });

/** POST /api/wishes/:slug/redo — the free redo. Only the buyer knows the order id. */
export async function POST(req: Request, ctx: RouteContext<"/api/wishes/[slug]/redo">) {
  const { slug } = await ctx.params;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const wish = await prisma.wish.findUnique({ where: { slug }, include: { order: true } });
  if (!wish || wish.orderId !== parsed.data.orderId || wish.order.status !== "PAID" || isExpired(wish)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!(await redoVideo(wish.id))) {
    return NextResponse.json({ error: "The free redo is already used." }, { status: 409 });
  }
  return NextResponse.json({ ok: true });
}
