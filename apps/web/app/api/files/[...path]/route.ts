import { readFile } from "node:fs/promises";
import { NextResponse } from "next/server";
import { STORAGE, localPath, mimeFor } from "@/lib/storage";

export const runtime = "nodejs";

/** Serves locally stored previews/videos (development only), with Range support for video. */
export async function GET(req: Request, ctx: RouteContext<"/api/files/[...path]">) {
  const { path } = await ctx.params;
  const file = STORAGE === "local" ? localPath(path.join("/")) : null;
  const data = file ? await readFile(/*turbopackIgnore: true*/ file).catch(() => null) : null;
  if (!file || !data) return new NextResponse("Not found", { status: 404 });

  const headers = { "Content-Type": mimeFor(file), "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  const range = req.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, data.length - Number(range[2]));
    const end = range[1] && range[2] ? Math.min(Number(range[2]), data.length - 1) : data.length - 1;
    if (start > end) return new NextResponse(null, { status: 416, headers: { "Content-Range": `bytes */${data.length}` } });
    return new NextResponse(new Uint8Array(data.subarray(start, end + 1)), {
      status: 206,
      headers: { ...headers, "Content-Range": `bytes ${start}-${end}/${data.length}` },
    });
  }
  return new NextResponse(new Uint8Array(data), { headers });
}
