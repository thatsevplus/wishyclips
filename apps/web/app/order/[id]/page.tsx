import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@bestwishes/db";
import { OrderProgress } from "@/components/OrderProgress";
import { getOrderView, syncCheckoutSession } from "@/lib/orders";

export const metadata = { title: "Your New Year videos — wishyclips", robots: { index: false } };

export default async function OrderPage({ params, searchParams }: PageProps<"/order/[id]">) {
  const { id } = await params;
  const { session_id } = await searchParams;

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) notFound();

  // Don't wait for the Stripe webhook: confirm payment right away.
  if (typeof session_id === "string") {
    await syncCheckoutSession(order, session_id).catch((err) => console.error("[order] sync failed", err));
  }

  const view = await getOrderView(id);
  if (!view) notFound();

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col items-center gap-8 px-5 py-8">
      <Link href="/" className="font-display text-lg font-bold">
        wishy<span className="text-gold-400">clips</span>
      </Link>
      <OrderProgress initial={view} />
    </main>
  );
}
