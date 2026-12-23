import { NextResponse } from "next/server";
import { verifyReplicateWebhook, type Prediction } from "@bestwishes/video";
import { handleReplicatePrediction } from "@/lib/wishes";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Replicate calls this when a preview (Seedream) prediction completes. */
export async function POST(req: Request) {
  const body = await req.text();
  const valid = await verifyReplicateWebhook({
    id: req.headers.get("webhook-id"),
    timestamp: req.headers.get("webhook-timestamp"),
    signature: req.headers.get("webhook-signature"),
    body,
  });
  if (!valid) return NextResponse.json({ error: "Invalid signature" }, { status: 401 });

  await handleReplicatePrediction(JSON.parse(body) as Prediction);
  return NextResponse.json({ ok: true });
}
