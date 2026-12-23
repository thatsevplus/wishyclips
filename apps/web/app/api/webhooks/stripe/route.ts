import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { fulfillOrder, paidCartFromSession } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";
export const maxDuration = 60;

/** Stripe → checkout.session.completed / async_payment_succeeded */
export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret || !signature) return NextResponse.json({ error: "Not configured" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(await req.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded") {
    const session = event.data.object;
    const cart = paidCartFromSession(session);
    if (cart) await fulfillOrder(cart, session.customer_details?.email);
    else if (session.payment_status === "paid") console.error("[stripe] paid session with invalid cart", session.id);
  }
  return NextResponse.json({ received: true });
}
