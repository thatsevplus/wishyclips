"use client";

import { LETTERINGS, LETTERING_DEFS, type LetteringKey } from "@bestwishes/shared";
import { SCENE_DEFS, type SceneKey } from "@bestwishes/video/scenes";
import { sceneBackground } from "./SceneCards";

/** How "Happy New Year" looks on the video, shown over the chosen scene. */
export function LetteringPicker({ value, scene, onChange }: { value: LetteringKey; scene: SceneKey; onChange: (v: LetteringKey) => void }) {
  return (
    <section>
      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-champagne/50">Title style</p>
      <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Title style">
        {LETTERINGS.map((key) => {
          const def = LETTERING_DEFS[key];
          const active = key === value;
          return (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(key)}
              className={`overflow-hidden rounded-2xl border-2 text-left transition ${active ? "border-gold-400" : "border-transparent hover:border-white/25"}`}
            >
              <span className="grid aspect-[12/5] place-items-center" style={sceneBackground(SCENE_DEFS[scene], "card")}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={def.image} alt="" className="h-full w-full object-contain" />
              </span>
              <span className={`block px-3 py-1.5 text-xs font-semibold ${active ? "bg-gold-400 text-night-950" : "bg-white/5 text-champagne/70"}`}>
                {def.label}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-champagne/50">It appears in the last 2 seconds of the video.</p>
    </section>
  );
}
