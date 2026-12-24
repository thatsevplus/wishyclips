"use client";

import { LETTERING_DEFS, toLettering } from "@bestwishes/shared";
import { SCENE_DEFS, type SceneKey } from "@bestwishes/video/scenes";
import { sceneBackground } from "./SceneCards";
import type { PreviewStatus } from "./types";

interface Props {
  status: PreviewStatus;
  url: string | null;
  scene: SceneKey;
  stale?: boolean;
  lettering?: string;
}

/** 9:16 still preview with a PREVIEW watermark (like a video thumbnail). */
export function PreviewCard({ status, url, scene, stale, lettering }: Props) {
  const def = SCENE_DEFS[scene];

  return (
    <div
      className="relative mx-auto aspect-[9/16] w-full max-w-[340px] overflow-hidden rounded-[1.75rem] border border-white/10 shadow-[0_30px_100px_-20px_#000]"
      style={sceneBackground(def, "full")}
    >
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt="Preview of your New Year video"
          draggable={false}
          onContextMenu={(e) => e.preventDefault()}
          className={`absolute inset-0 h-full w-full select-none object-cover transition ${status === "PROCESSING" ? "scale-105 blur-md" : ""}`}
        />
      )}

      {/* The title as it will sit on the video */}
      {url && status === "READY" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={LETTERING_DEFS[toLettering(lettering)].image}
          alt="Happy New Year title"
          draggable={false}
          className="pointer-events-none absolute inset-x-0 top-[3%] w-full select-none"
        />
      )}

      {/* Repeated diagonal watermark + badge */}
      {url && status === "READY" && (
        <>
          <div aria-hidden className="pointer-events-none absolute inset-0 flex rotate-[-24deg] scale-150 flex-col justify-center gap-16 opacity-[0.13]">
            {Array.from({ length: 6 }, (_, i) => (
              <p key={i} className="whitespace-nowrap font-display text-3xl font-bold tracking-widest text-white">
                wishyclips · PREVIEW · wishyclips · PREVIEW
              </p>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-4 flex justify-center">
            <span className="rounded-lg bg-black/60 px-3 py-1 font-display text-sm font-bold tracking-wide text-white backdrop-blur">
              wishyclips · PREVIEW
            </span>
          </div>
          <div className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/40 text-2xl text-white backdrop-blur">
            ▶
          </div>
        </>
      )}

      {status === "PROCESSING" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-night-950/40 text-center">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-gold-400/25 border-t-gold-400" />
          <p className="px-6 font-display text-lg text-champagne">Crafting your moment…</p>
          <p className="text-xs text-champagne/60">Usually 15–40 seconds</p>
        </div>
      )}

      {status === "NONE" && !url && (
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-1 p-6 text-center">
          <p className="font-display text-2xl font-semibold text-champagne">{def.label}</p>
          <p className="text-sm text-champagne/70">Your free preview appears here</p>
        </div>
      )}

      {status === "FAILED" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-night-950/60 p-8 text-center">
          <span className="text-4xl">🎇</span>
          <p className="text-sm text-champagne/80">That preview fizzled. Try clearer, front-facing photos.</p>
        </div>
      )}

      {stale && status === "READY" && (
        <div className="absolute inset-x-2 top-2 flex justify-center">
          <span className="rounded-full bg-gold-400/90 px-2.5 py-1 text-[10px] font-semibold text-night-950">
            You changed the scene. Update the preview.
          </span>
        </div>
      )}
    </div>
  );
}
