import Stripe from "stripe";

/** How long a payment page stays open (Stripe allows 30 minutes to 24 hours). */
export const CHECKOUT_TTL_SECONDS = 60 * 60;

let stripe: Stripe | undefined;

export function getStripe(): Stripe {
  if (!stripe) {
    const key = process.env.STRIPE_SECRET_KEY;
    if (!key) throw new Error("STRIPE_SECRET_KEY is not set");
    stripe = new Stripe(key);
  }
  return stripe;
}

/** Expires an earlier payment page. "paid" means it was completed and must be fulfilled instead. */
export async function closeCheckoutSession(id: string): Promise<"closed" | "paid"> {
  const session = await getStripe()
    .checkout.sessions.retrieve(id)
    .catch((err: { code?: string }) => {
      // e.g. created with another Stripe account or mode: nothing left to close.
      if (err.code === "resource_missing") return null;
      throw err;
    });
  if (session?.status === "complete") return "paid";
  if (session?.status === "open") await getStripe().checkout.sessions.expire(id);
  return "closed";
}
