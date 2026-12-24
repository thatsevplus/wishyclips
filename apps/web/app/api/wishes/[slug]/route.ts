import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@bestwishes/db";
import { LETTERINGS, MAX_MESSAGE_CHARS } from "@bestwishes/shared";
import { refreshWish, serializeWish } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET /api/wishes/:slug — polling. Syncs preview/video state with Higgsfield. */
export async function GET(_req: Request, ctx: RouteContext<"/api/wishes/[slug]">) {
  const { slug } = await ctx.params;
  const wish = await prisma.wish.findUnique({ where: { slug } });
  if (!wish) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const fresh = await refreshWish(wish);
  return NextResponse.json(
    { wish: serializeWish(fresh) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

const patchSchema = z.object({
  fromName: z.string().trim().min(1).max(40).optional(),
  toName: z.string().trim().max(40).nullable().optional(),
  message: z.string().trim().max(MAX_MESSAGE_CHARS).nullable().optional(),
  lettering: z.enum(LETTERINGS).optional(),
});

/** PATCH /api/wishes/:slug — edit the text (message, names, lettering style) without a new preview. */
export async function PATCH(req: Request, ctx: RouteContext<"/api/wishes/[slug]">) {
  const { slug } = await ctx.params;
  const parsed = patchSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });

  const wish = await prisma.wish.findUnique({ where: { slug } });
  if (!wish) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (wish.status !== "DRAFT") return NextResponse.json({ error: "Already paid" }, { status: 409 });

  const { toName, message, fromName, lettering } = parsed.data;
  const updated = await prisma.wish.update({
    where: { id: wish.id },
    data: {
      ...(fromName !== undefined && { fromName }),
      ...(lettering !== undefined && { lettering }),
      ...(toName !== undefined && { toName: toName || null }),
      ...(message !== undefined && { message: message || null }),
    },
  });
  return NextResponse.json({ wish: serializeWish(updated) });
}
