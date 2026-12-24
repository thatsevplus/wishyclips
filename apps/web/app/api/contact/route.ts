import { NextResponse } from "next/server";
import { Resend } from "resend";
import { z } from "zod";
import { LEGAL } from "@/lib/legal";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(1).max(100).transform((v) => v.replace(/[\r\n]+/g, " ")),
  email: z.email().max(254),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(200).optional(),
});

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
/** Best effort, per server instance. The hidden field stops the simple bots. */
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > MAX_PER_WINDOW;
}

/** POST /api/contact — relays the contact letter to our inbox. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Add your name, a valid email and a message." }, { status: 400 });
  }
  const { name, email, message, website } = parsed.data;
  // Bots fill the hidden field. Pretend it worked.
  if (website) return NextResponse.json({ ok: true });

  if (rateLimited(req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown")) {
    return NextResponse.json({ error: "Too many messages. Try again in a few minutes." }, { status: 429 });
  }

  const unavailable = NextResponse.json({ error: `We can't send from here right now. Write to ${LEGAL.email}.` }, { status: 503 });
  const key = process.env.RESEND_API_KEY;
  if (!key) return unavailable;

  const { error } = await new Resend(key).emails.send({
    from: process.env.EMAIL_FROM || "Wishy Team <onboarding@resend.dev>",
    to: process.env.CONTACT_TO_EMAIL || LEGAL.email,
    replyTo: email,
    subject: `wishyclips contact: ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`,
  });
  if (error) {
    console.error("[contact] Resend rejected the message", error.message);
    return unavailable;
  }
  return NextResponse.json({ ok: true });
}
