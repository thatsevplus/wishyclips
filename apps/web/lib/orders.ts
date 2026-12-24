import type Stripe from "stripe";
import { prisma, type Order } from "@bestwishes/db";
import { BUNDLES, BUNDLE_KEYS, type BundleKey } from "@bestwishes/shared";
import { getStripe } from "./stripe";
import { refreshWish, serializeWish, startVideo } from "./wishes";

/** Exactly what a Checkout Session charged for, stored in its metadata at creation. */
export interface PaidCart {
  orderId: string;
  bundle: BundleKey;
  slugs: string[];
}

export function cartMetadata(cart: PaidCart): Record<string, string> {
  return {
    orderId: cart.orderId,
    bundle: cart.bundle,
    slugs: cart.slugs.join(","),
  };
}

/** Reads and checks the paid cart from a Stripe session. Returns null if anything is off. */
export function paidCartFromSession(session: Stripe.Checkout.Session): PaidCart | null {
  // "no_payment_required": a 100% coupon.
  if (session.payment_status !== "paid" && session.payment_status !== "no_payment_required") return null;
  const m = session.metadata ?? {};
  const bundle = m.bundle as BundleKey;
  if (!m.orderId || !BUNDLE_KEYS.includes(bundle)) return null;
  const slugs = (m.slugs ?? "").split(",").filter(Boolean);
  if (slugs.length !== BUNDLES[bundle].count) return null;
  // Defense in depth: the amount actually paid must cover the cart.
  if ((session.amount_subtotal ?? 0) < BUNDLES[bundle].priceCents) return null;
  return { orderId: m.orderId, bundle, slugs };
}

/**
 * The ONLY path that starts video generation: called after a verified payment
 * (Stripe webhook or success page), or by the local-only DEV_SKIP_PAYMENT switch.
 * Starts exactly the paid videos.
 * Idempotent: only the first caller claims the order.
 */
export async function fulfillOrder(cart: PaidCart, email?: string | null): Promise<void> {
  // Claim and mark the videos in ONE transaction: a crash can't leave a paid order with nothing to make.
  await prisma.$transaction(async (tx) => {
    const claimed = await tx.order.updateMany({
      where: { id: cart.orderId, status: { in: ["DRAFT", "CHECKOUT"] } },
      data: { status: "PAID", paidAt: new Date(), bundle: cart.bundle, ...(email ? { email } : {}) },
    });
    if (claimed.count === 0) return;

    // A preview being redone still has its previous picture, so the paid video is never dropped.
    const paid = await tx.wish.findMany({
      where: { orderId: cart.orderId, slug: { in: cart.slugs }, status: "DRAFT", previewUrl: { not: null } },
      take: BUNDLES[cart.bundle].count,
    });
    if (paid.length < cart.slugs.length) {
      console.error(`[orders] ${cart.orderId}: paid for ${cart.slugs.length} videos, found ${paid.length}`);
    }
    const paidIds = paid.map((w) => w.id);
    await tx.wish.updateMany({ where: { id: { in: paidIds } }, data: { status: "PENDING" } });
  });

  // Also runs on a repeated webhook, which picks up anything left waiting.
  const pending = await prisma.wish.findMany({ where: { orderId: cart.orderId, status: "PENDING" } });
  await Promise.all(pending.map(startVideo));
}

/** Success page fallback when the Stripe webhook hasn't arrived yet. */
export async function syncCheckoutSession(order: Order, sessionId: string): Promise<void> {
  const session = await getStripe().checkout.sessions.retrieve(sessionId);
  if (session.metadata?.orderId !== order.id) return;
  if (order.status === "PAID") return;
  const cart = paidCartFromSession(session);
  if (cart) await fulfillOrder(cart, session.customer_details?.email);
}

export async function getOrderView(orderId: string, refresh = false) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { wishes: { orderBy: { position: "asc" } } },
  });
  if (!order) return null;

  // After payment, only show the videos that were paid for.
  const shown = order.status === "PAID" ? order.wishes.filter((w) => w.status !== "DRAFT") : order.wishes;
  const wishes = refresh
    ? await Promise.all(shown.map(refreshWish))
    : shown;

  return {
    id: order.id,
    status: order.status,
    bundle: order.bundle,
    amountCents: order.amountCents,
    reminders: {
      timezone: order.timezone,
      midnightAt: order.midnightAt?.toISOString() ?? null,
      enabled: !order.remindersOff,
    },
    wishes: wishes.map(serializeWish),
  };
}

export type OrderView = NonNullable<Awaited<ReturnType<typeof getOrderView>>>;
