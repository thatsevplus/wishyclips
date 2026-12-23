"use client";

import { SCENE_LIST, type SceneDefinition, type SceneKey } from "@bestwishes/video/scenes";
import { SwipeRow } from "@/components/SwipeRow";

/**
 * Faded scene picture over its gradient, as a CSS background. If the file in
 * /public/scenes is missing, the url() layer fails and the gradient shows.
 */
export function sceneBackground(scene: SceneDefinition, fade: "card" | "full" = "card") {
  const overlay =
    fade === "card"
      ? "linear-gradient(to top, rgba(4,6,26,.92) 8%, rgba(4,6,26,.25) 55%, rgba(4,6,26,0))"
      : "linear-gradient(to top, rgba(4,6,26,.9), rgba(4,6,26,.35) 50%, rgba(4,6,26,.55))";
  return {
    backgroundImage: `${overlay}, url(${scene.image}), ${scene.gradient}`,
    backgroundSize: "cover",
    backgroundPosition: "center",
  } as const;
}

interface TileProps {
  scene: SceneDefinition;
  active?: boolean;
  size?: "sm" | "lg";
  onClick: () => void;
  role?: string;
}

/** One scene card: picture zooms on hover, fades into the night at the bottom. */
export function SceneTile({ scene, active = false, size = "sm", onClick, role }: TileProps) {
  const lg = size === "lg";
  return (
    <button
      type="button"
      role={role}
      aria-checked={role === "radio" ? active : undefined}
      onClick={onClick}
      className={`group relative isolate flex shrink-0 snap-start flex-col justify-end overflow-hidden text-left transition duration-300 ${
        lg ? "aspect-[3/4] w-[62vw] max-w-[260px] rounded-3xl p-4 sm:w-auto sm:max-w-none" : "aspect-[3/4] w-[28vw] max-w-[132px] rounded-2xl p-2.5 sm:w-auto sm:max-w-none"
      } ${active ? "ring-2 ring-gold-400 ring-offset-2 ring-offset-night-950" : lg ? "" : "opacity-60 hover:opacity-100"}`}
    >
      {/* picture layer */}
      <span
        aria-hidden
        className="absolute inset-0 -z-20 bg-cover bg-center transition-transform duration-700 ease-out group-hover:scale-110"
        style={{ backgroundImage: `url(${scene.image}), ${scene.gradient}` }}
      />
      {/* fade layer: night, or gold when selected */}
      <span
        aria-hidden
        className={`absolute inset-0 -z-10 bg-gradient-to-t to-transparent to-70% ${
          active ? "from-gold-400 from-15% via-gold-400/75 via-40%" : "from-night-950 from-8% via-night-950/75 via-35%"
        }`}
      />

      <span className={`flex items-center gap-1.5 font-display font-semibold leading-tight ${active ? "text-night-950" : "text-white drop-shadow"} ${lg ? "text-lg" : "text-[13px]"}`}>
        <span aria-hidden className={lg ? "text-lg" : "text-xs"}>
          {scene.emoji}
        </span>
        {scene.label}
      </span>
      {lg && <span className="mt-1 text-sm leading-snug text-white/70">{scene.blurb}</span>}
    </button>
  );
}

/** Scene picker inside the builder. */
export function SceneCards({ value, onChange }: { value: SceneKey; onChange: (s: SceneKey) => void }) {
  return (
    <div>
      <SwipeRow
        role="radiogroup"
        aria-label="Scene"
        className="-mx-5 flex snap-x scroll-px-5 gap-2.5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-5 sm:overflow-visible sm:px-0"
      >
        {SCENE_LIST.map((s) => (
          <SceneTile key={s.key} scene={s} role="radio" active={s.key === value} onClick={() => onChange(s.key)} />
        ))}
      </SwipeRow>
    </div>
  );
}
