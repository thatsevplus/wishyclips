"use client";

import { useEffect, useRef, useState } from "react";
import { VibeSelector } from "@/components/VibeSelector";
import { STYLE_LIST, vibeImage as posterFor, type WishStyleKey } from "@bestwishes/video/styles";

const SLIDE_MS = 4000;
const COUNT = STYLE_LIST.length;

/**
 * One example per vibe, as a carousel. Each slide shows public/demo/<vibe>.jpg,
 * or plays <vibe>.mp4 when that file exists.
 */
export function HeroDemo({ videos = {} }: { videos?: Partial<Record<WishStyleKey, string>> }) {
  const [active, setActive] = useState(0);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const current = STYLE_LIST[active]!;
  const playing = !!videos[current.key];

  const go = (i: number) => setActive((i + COUNT) % COUNT);

  useEffect(() => {
    // Videos advance when they end; stills advance on a timer.
    if (paused || playing || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive((i) => (i + 1) % COUNT), SLIDE_MS);
    return () => clearTimeout(t);
  }, [active, paused, playing]);

  return (
    <div
      className="relative mx-auto w-full max-w-[440px] lg:w-[380px] xl:w-[440px]"
      role="region"
      aria-roledescription="carousel"
      aria-label="Example videos by vibe"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative h-[390px] overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_12%,#000_88%,transparent)] sm:h-[500px]"
        onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
        onTouchEnd={(e) => {
          const dx = e.changedTouches[0]!.clientX - (touchX.current ?? 0);
          if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
        }}
      >
        {STYLE_LIST.map((s, i) => {
          // Shortest way around the circle: -2..2
          const offset = ((i - active + COUNT + 2) % COUNT) - 2;
          const on = offset === 0;
          const video = videos[s.key];
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => go(i)}
              aria-label={`${s.label} example`}
              aria-hidden={Math.abs(offset) > 1}
              tabIndex={Math.abs(offset) > 1 ? -1 : 0}
              className="absolute left-1/2 top-1/2 aspect-[9/16] h-[92%] overflow-hidden rounded-[2rem] border-4 border-night-800 bg-night-900 shadow-[0_30px_80px_-20px_#000] transition-all duration-700 ease-[cubic-bezier(0.4,0,0.2,1)]"
              style={{
                transform: `translate(-50%, -50%) translateX(${offset * 62}%) scale(${on ? 1 : 0.8})`,
                opacity: on ? 1 : Math.abs(offset) === 1 ? 0.45 : 0,
                zIndex: 10 - Math.abs(offset),
              }}
            >
              <span
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${posterFor(s.key)}), linear-gradient(160deg,#1b1f5e,#c9a24d)` }}
              />
              {video && on && (
                <video
                  src={video}
                  poster={posterFor(s.key)}
                  autoPlay
                  muted={muted}
                  playsInline
                  onEnded={(e) => (paused ? void e.currentTarget.play() : go(i + 1))}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              )}
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night-950 via-night-950/70 to-transparent px-4 pb-4 pt-12 text-left">
                <span className="block font-display text-lg font-semibold text-white">
                  {s.emoji} {s.label}
                </span>
              </span>
            </button>
          );
        })}
        {playing && (
          <button
            type="button"
            onClick={() => setMuted((m) => !m)}
            className="absolute bottom-24 right-[22%] z-20 grid h-9 w-9 place-items-center rounded-full bg-black/50 backdrop-blur"
            aria-label={muted ? "Unmute demo" : "Mute demo"}
          >
            {muted ? "🔇" : "🔊"}
          </button>
        )}
      </div>

      {/* Which vibe is on screen */}
      <div className="mt-3">
        <VibeSelector value={current.key} onChange={(key) => go(STYLE_LIST.findIndex((s) => s.key === key))} />
      </div>
    </div>
  );
}
