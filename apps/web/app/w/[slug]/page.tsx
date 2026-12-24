import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { prisma } from "@bestwishes/db";
import { STYLES } from "@bestwishes/video/styles";
import { ShareSheet } from "@/components/ShareSheet";
import { WishPending } from "@/components/WishPending";
import { wishUrl } from "@/lib/env";
import { isExpired } from "@/lib/wishes";

const getWish = cache((slug: string) => prisma.wish.findUnique({ where: { slug } }));

function headline(fromName: string, toName: string | null) {
  return toName ? `${toName}, ${fromName} sent you a New Year wish 🍾` : `${fromName} sent you a New Year wish 🍾`;
}

export async function generateMetadata({ params }: PageProps<"/w/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const wish = await getWish(slug);
  if (!wish) return {};
  const title = headline(wish.fromName, wish.toName);
  const description = "Tap to watch your 5-second New Year video — made with wishyclips";
  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: wishUrl(slug),
      type: "video.other",
      // og:video lets iMessage / Telegram / Slack play the clip inline.
      ...(wish.videoUrl && !isExpired(wish)
        ? { videos: [{ url: wish.videoUrl, secureUrl: wish.videoUrl, type: "video/mp4", width: 720, height: 1280 }] }
        : {}),
    },
    twitter: { card: "summary_large_image", title, description },
    robots: { index: false },
  };
}

export default async function WishPage({ params }: PageProps<"/w/[slug]">) {
  const { slug } = await params;
  const wish = await getWish(slug);
  if (!wish || wish.status === "DRAFT") notFound();

  if (wish.status === "SUCCEEDED") {
    prisma.wish.update({ where: { id: wish.id }, data: { views: { increment: 1 } } }).catch(() => {});
  }

  const style = STYLES[wish.style];

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center gap-6 px-5 py-8 text-center">
      <Link href="/" className="font-display text-lg font-bold">
        wishy<span className="text-gold-400">clips</span>
      </Link>

      <h1 className="font-display text-3xl font-bold leading-tight text-gold-300">
        {headline(wish.fromName, wish.toName)}
      </h1>

      {isExpired(wish) ? (
        <p className="glass rounded-2xl p-6 text-champagne/70">
          This video has expired. Wishes stay online for 30 days, then they are deleted. ⏳
        </p>
      ) : wish.videoUrl ? (
        <>
          <video
            src={wish.videoUrl}
            autoPlay
            loop
            playsInline
            controls
            className="aspect-[9/16] max-h-[65vh] rounded-3xl bg-black shadow-[0_30px_100px_-20px_#f2c14e55]"
          />
          {wish.message && <p className="max-w-sm whitespace-pre-line text-lg text-champagne">“{wish.message}”</p>}
          <p className="text-sm text-champagne/60">
            {style.emoji} {style.label} edition
          </p>
          <ShareSheet url={wishUrl(wish.slug)} videoUrl={wish.videoUrl} fromName={wish.fromName} toName={wish.toName} />
          {wish.expiresAt && (
            <p className="text-xs text-champagne/50">
              Available until {new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(wish.expiresAt)}. Download it to keep it.
            </p>
          )}
        </>
      ) : wish.status === "FAILED" ? (
        <p className="glass rounded-2xl p-6 text-champagne/70">This wish got lost in the fireworks. 🎇</p>
      ) : (
        <WishPending slug={wish.slug} />
      )}

      <Link
        href="/#create"
        className="btn btn-ghost mt-4"
      >
        Forget boring messages → make your own
      </Link>
    </main>
  );
}
