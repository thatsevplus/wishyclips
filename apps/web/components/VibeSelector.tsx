"use client";

import { STYLE_LIST, type WishStyleKey } from "@bestwishes/video/styles";

/** The five vibes on a single line. Used by the hero carousel and the builder. */
export function VibeSelector({ value, onChange }: { value: WishStyleKey; onChange: (key: WishStyleKey) => void }) {
  return (
    <div role="radiogroup" aria-label="Vibe, from funny to serious" className="glass grid grid-cols-5 gap-0.5 rounded-2xl p-1">
      {STYLE_LIST.map((s) => {
        const on = s.key === value;
        return (
          <button
            key={s.key}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(s.key)}
            className={`flex min-w-0 flex-col items-center gap-0.5 rounded-xl py-1.5 transition duration-300 ${
              on ? "bg-gold-400 text-night-950" : "text-champagne/65 hover:bg-white/10 hover:text-champagne"
            }`}
          >
            <span aria-hidden className="text-base leading-none">
              {s.emoji}
            </span>
            <span className="whitespace-nowrap text-[9.5px] font-semibold tracking-tight sm:text-[11px]">{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}
