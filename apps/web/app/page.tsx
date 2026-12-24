import { Countdown } from "@/components/Countdown";
import { existsSync } from "node:fs";
import path from "node:path";
import { BUNDLES, formatPrice } from "@bestwishes/shared";
import { STYLE_LIST } from "@bestwishes/video/styles";
import { Faq } from "@/components/Faq";
import { HeroDemo } from "@/components/HeroDemo";
import { PartyHat } from "@/components/PartyHat";
import { Studio } from "@/components/Studio";
import { TryForFree } from "@/components/TryForFree";

/** Demo clips found in public/demo, named after the vibe (e.g. goofy.mp4). */
function demoVideos() {
  return Object.fromEntries(
    STYLE_LIST.flatMap((s) => {
      const file = `demo/${s.key.toLowerCase().replace("_", "-")}.mp4`;
      return existsSync(path.join(process.cwd(), "public", file)) ? [[s.key, `/${file}`]] : [];
    }),
  );
}

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 pb-10 sm:px-8">
      <header className="grid grid-cols-[1fr_auto] items-center gap-3 py-4 sm:grid-cols-[1fr_auto_1fr] sm:py-6">
        <span className="font-display text-xl font-bold tracking-tight">
          wishy<span className="text-gold-400">clips</span>
        </span>
        <div className="order-3 col-span-2 justify-self-center sm:order-2 sm:col-span-1">
          <Countdown />
        </div>
        <span className="relative order-2 justify-self-end whitespace-nowrap rounded-full bg-gradient-to-r from-gold-300 to-gold-400 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-night-950 shadow-[0_0_32px_-6px_#f2c14e] sm:order-3 sm:px-4 sm:text-xs">
          New Year edition
          <PartyHat className="pointer-events-none absolute -right-1.5 -top-3.5 h-5 w-5 rotate-[30deg]" />
        </span>
      </header>

      <section className="flex flex-col items-center pt-6 pb-14 text-center sm:pt-12 lg:pb-20">
        <h1 className="font-display text-[2.75rem] font-extrabold leading-[0.95] tracking-tight sm:text-7xl">
          Forget boring
          <br />
          messages,
          <br />
          <span className="text-shimmer">SEND LAUGH.</span>
        </h1>
        <p className="mt-4 whitespace-nowrap text-[length:min(3.55vw,1.125rem)] text-champagne/75 sm:mt-5 sm:text-lg">
          Wish New Year to your loved ones with funny videos.
        </p>
        <TryForFree className="mt-7 w-full max-w-xs" />
        <p className="mt-3 text-sm text-champagne/60">
          {formatPrice(BUNDLES.ONE.priceCents)} a video.{" "}
          <span className="highlight">
            Buy 2, get 1 free
          </span>
        </p>
        <div className="mt-10 w-full">
          <HeroDemo videos={demoVideos()} />
        </div>
      </section>

      <Studio />

      <Faq />
    </main>
  );
}
