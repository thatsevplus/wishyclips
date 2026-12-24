import { NextResponse } from "next/server";
import ffmpeg from "ffmpeg-static";
import { prisma } from "@bestwishes/db";
import { toGif } from "@bestwishes/video/finish";
import { download, toModelInput } from "@/lib/storage";
import { isExpired } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET /api/wishes/:slug/gif — the finished video as a GIF, made on demand and cached by the CDN. */
export async function GET(_req: Request, ctx: RouteContext<"/api/wishes/[slug]/gif">) {
  const { slug } = await ctx.params;
  const wish = await prisma.wish.findUnique({ where: { slug } });
  if (!wish?.videoUrl || isExpired(wish)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const source = await toModelInput(wish.videoUrl);
  const clip = typeof source === "string" ? (await download(source)).data : Buffer.from(await source.arrayBuffer());
  const gif = await toGif(clip, ffmpeg!);
  // Streamed: a GIF can be larger than the limit on buffered responses.
  return new Response(new Blob([new Uint8Array(gif)]).stream(), {
    headers: {
      "Content-Type": "image/gif",
      "Content-Disposition": 'inline; filename="happy-new-year.gif"',
      "Cache-Control": "public, max-age=3600, s-maxage=3600",
    },
  });
}
