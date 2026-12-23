import { NextResponse } from "next/server";
import { z } from "zod";
import { handleVideoNotification } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({ request_id: z.string().min(1).max(100) });

/**
 * Higgsfield calls this when a video is done. Nothing in the body is trusted
 * beyond the request id, whose state we fetch ourselves with our API key.
 */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  await handleVideoNotification(parsed.data.request_id);
  return NextResponse.json({ ok: true });
}
