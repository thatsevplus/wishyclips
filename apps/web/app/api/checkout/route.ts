import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@bestwishes/db";
import {
  BUNDLES,
  BUNDLE_KEYS,
  isValidTimeZone,
  newYearMidnight,
} from "@bestwishes/shared";
import { APP_URL, SKIP_PAYMENT } from "@/lib/env";
import { cartMetadata, fulfillOrder, syncCheckoutSession, type PaidCart } from "@/lib/orders";
import { CHECKOUT_TTL_SECONDS, closeCheckoutSession, getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const schema = z.object({
  orderId: z.string(),
  bundle: z.enum(BUNDLE_KEYS),
  /** Express request for immediate generation + withdrawal-right waiver (EU 2011/83 art. 16(m)). */
  acceptTerms: z.literal(true, { message: "Please accept the Terms to continue" }),
  items: z.array(z.object({ slug: z.string() })).min(1).max(3),
  /** Buyer's browser timezone, for the midnight reminders. */
  timezone: z.string().refine(isValidTimeZone).catch("UTC"),
});

const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

/** POST /api/checkout — validate the cart, open Stripe Checkout. */
export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return bad(parsed.error.issues[0]?.message ?? "Invalid cart");
  const { orderId, bundle, items, timezone } = parsed.data;
  const def = BUNDLES[bundle];

  if (items.length !== def.count) return bad(`Your ${def.label} bundle needs ${def.count} personalized videos`);

  const order = await prisma.order.findUnique({ where: { id: orderId }, include: { wishes: true } });
  if (!order) return bad("Order not found", 404);
  if (order.status === "PAID") return bad("This order is already paid", 409);

  const bySlug = new Map(order.wishes.map((w) => [w.slug, w]));
  const selected = items.map((it, i) => ({ ...it, wish: bySlug.get(it.slug), position: i + 1 }));
  for (const s of selected) {
    if (!s.wish) return bad(`Video ${s.position} is not part of this order`);
    if (s.wish.previewStatus !== "READY") return bad(`Video ${s.position} needs a preview first`);
  }

  // An older payment page must not stay payable once the cart changes.
  if (!SKIP_PAYMENT && order.stripeSessionId && (await closeCheckoutSession(order.stripeSessionId)) === "paid") {
    await syncCheckoutSession(order, order.stripeSessionId);
    return bad("This order is already paid", 409);
  }

  const amountCents = def.priceCents;
  await prisma.$transaction([
    ...selected.map((s) => prisma.wish.update({ where: { id: s.wish!.id }, data: { position: s.position } })),
    prisma.order.update({
      where: { id: orderId },
      data: { bundle, amountCents, status: "CHECKOUT", timezone, midnightAt: newYearMidnight(timezone), remindersOff: true },
    }),
  ]);

  const cart: PaidCart = { orderId, bundle, slugs: selected.map((s) => s.wish!.slug) };

  if (SKIP_PAYMENT) {
    // No Stripe here, so no customer email: DEV_TEST_EMAIL lets you test the Resend email.
    await fulfillOrder(cart, process.env.DEV_TEST_EMAIL);
    return NextResponse.json({ url: `${APP_URL}/order/${orderId}` });
  }

  // Send the buyer back to the address they paid from: it surely loads for them, and their cart is saved there.
  const origin = new URL(req.url).origin;

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    // Coupon field on the Stripe page. Codes are created in the Stripe dashboard.
    allow_promotion_codes: true,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: def.priceCents,
          product_data: { name: `wishyclips — ${def.label}`, description: "New Year video wishes" },
        },
      },
    ],
    metadata: { ...cartMetadata(cart), terms_accepted_at: new Date().toISOString() },
    client_reference_id: orderId,
    expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_TTL_SECONDS,
    success_url: `${origin}/order/${orderId}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/?order=${orderId}#create`,
  });

  await prisma.order.update({ where: { id: orderId }, data: { stripeSessionId: session.id } });
  return NextResponse.json({ url: session.url });
}
