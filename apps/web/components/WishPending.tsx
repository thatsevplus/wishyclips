"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ChampagneLoader } from "./ChampagneLoader";

/** Shown on the share page if someone opens the link before the video is ready. */
export function WishPending({ slug }: { slug: string }) {
  const router = useRouter();

  useEffect(() => {
    const id = setInterval(async () => {
      const res = await fetch(`/api/wishes/${slug}`, { cache: "no-store" });
      if (!res.ok) return;
      const { wish } = (await res.json()) as { wish: { status: string } };
      if (wish.status === "SUCCEEDED" || wish.status === "FAILED") router.refresh();
    }, 5000);
    return () => clearInterval(id);
  }, [slug, router]);

  return (
    <div className="glass flex flex-col items-center gap-4 rounded-3xl p-10">
      <ChampagneLoader />
      <p className="text-champagne/70">Your video is being made…</p>
    </div>
  );
}
