"use client";

import confetti from "canvas-confetti";
import { useEffect, useRef, useState } from "react";
import type { OrderView } from "@/lib/orders";
import { CART_STORAGE_KEY } from "./builder/Builder";
import { MidnightGuide } from "./MidnightGuide";
import { RedoButton } from "./RedoButton";
import { ShareSheet } from "./ShareSheet";

const LINES = ["Popping the champagne…", "Teaching your faces to dance…", "Lighting the fireworks…", "Almost midnight…"];

export function OrderProgress({ initial }: { initial: OrderView }) {
  const [order, setOrder] = useState(initial);
  const [line, setLine] = useState(0);
  // Known only in the browser. Share buttons and the add-on render once it is set,
  // so links and timezones never differ from what the server rendered.
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const celebrated = useRef(false);

  const working = order.wishes.some((w) => w.status === "PENDING" || w.status === "PROCESSING");
  const done = order.wishes.length > 0 && order.wishes.every((w) => w.status === "SUCCEEDED");

  async function reload() {
    const res = await fetch(`/api/orders/${order.id}`, { cache: "no-store" });
    if (res.ok) setOrder(((await res.json()) as { order: OrderView }).order);
  }

  function saveMessage(slug: string, text: string) {
    void fetch(`/api/orders/${order.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ message: { slug, text } }),
    }).catch(() => {});
  }

  useEffect(() => {
    // Clear the draft cart once paid.
    if (order.status === "PAID") localStorage.removeItem(CART_STORAGE_KEY);
  }, [order.status]);

  useEffect(() => {
    if (!working && order.status === "PAID") return;
    const id = setInterval(reload, 4000);
    const l = setInterval(() => setLine((i) => (i + 1) % LINES.length), 2500);
    return () => {
      clearInterval(id);
      clearInterval(l);
    };
  }, [working, order.id, order.status]);

  useEffect(() => {
    if (done && !celebrated.current) {
      celebrated.current = true;
      confetti({ particleCount: 180, spread: 100, origin: { y: 0.5 }, colors: ["#f2c14e", "#fff6e0", "#ff5d8f"] });
    }
  }, [done]);

  if (order.status !== "PAID") {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-3xl p-10 text-center">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold-400/20 border-t-gold-400" />
        <p className="text-champagne/80">Confirming your payment…</p>
      </div>
    );
  }

  return (
    <>
      <div className="text-center">
        <h1 className="font-display text-4xl font-bold text-gold-300">
          {done ? "Your wishes are ready 🎉" : "Making your videos…"}
        </h1>
        <p className="mt-2 text-champagne/70">
          {done ? "Send them now, or at midnight from your own WhatsApp. Links work for 30 days, so download any you want to keep." : `${LINES[line]} Each 5-second video takes 1–3 minutes.`}
        </p>
      </div>

      <div className={`grid w-full grid-cols-1 gap-6 ${order.wishes.length > 1 ? "md:grid-cols-2" : "max-w-md"}`}>
        {order.wishes.map((w) => (
          <div key={w.slug} className="glass flex min-w-0 flex-col gap-4 rounded-3xl p-5">
            <p className="text-sm font-semibold text-champagne/70">
              Video {w.position}
              {w.toName ? ` · for ${w.toName}` : ""}
            </p>
            {w.status === "SUCCEEDED" && w.videoUrl ? (
              <>
                <video src={w.videoUrl} autoPlay loop muted playsInline controls className="mx-auto aspect-[9/16] max-h-[55vh] rounded-2xl bg-black" />
                {origin && (
                  <>
                    <ShareSheet
                      url={`${origin}/w/${w.slug}`}
                      videoUrl={w.videoUrl}
                      fromName={w.fromName}
                      toName={w.toName}
                      initialMessage={w.message}
                      onSaveMessage={(text) => saveMessage(w.slug, text)}
                    />
                    {w.canRedo && <RedoButton orderId={order.id} slug={w.slug} onStarted={reload} />}
                  </>
                )}
              </>
            ) : w.status === "FAILED" ? (
              <p className="rounded-xl bg-rose-glow/15 p-4 text-sm text-rose-100">{w.error}</p>
            ) : (
              <div className="relative mx-auto aspect-[9/16] w-full max-w-[280px] overflow-hidden rounded-2xl">
                {w.previewUrl && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={w.previewUrl} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60 blur-sm" />
                )}
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <div className="h-12 w-12 animate-spin rounded-full border-4 border-gold-400/25 border-t-gold-400" />
                  <p className="text-sm text-champagne">Animating…</p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {done && origin && <MidnightGuide orderId={order.id} reminders={order.reminders} />}
    </>
  );
}
