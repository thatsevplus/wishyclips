"use client";

import { BUNDLE_LIST, formatPrice, type BundleKey } from "@bestwishes/shared";

export function BundlePicker({ value, onChange }: { value: BundleKey; onChange: (b: BundleKey) => void }) {
  return (
    <div className="flex flex-col gap-3" role="radiogroup" aria-label="How many videos">
      {BUNDLE_LIST.map((b) => {
        const active = b.key === value;
        return (
          <button
            type="button"
            role="radio"
            aria-checked={active}
            key={b.key}
            onClick={() => onChange(b.key)}
            className={`relative flex items-center gap-4 rounded-2xl px-4 py-3.5 text-left transition ${
              active ? "border border-gold-400 bg-gold-400/10" : "glass hover:border-white/25"
            }`}
          >
            {b.badge && (
              <span className="absolute -top-2.5 left-10 rounded-full bg-rose-glow px-2 py-0.5 text-[11px] font-bold text-white">{b.badge}</span>
            )}
            <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ${active ? "border-gold-400" : "border-champagne/40"}`}>
              {active && <span className="h-2.5 w-2.5 rounded-full bg-gold-400" />}
            </span>
            <span className="flex-1">
              <span className="block font-semibold">{b.label}</span>
              {b.count > 1 && (
                <span className="block text-xs text-champagne/60">
                  1 free · personalize every one
                </span>
              )}
            </span>
            <span className="font-display text-lg font-bold">{formatPrice(b.priceCents)}</span>
          </button>
        );
      })}
    </div>
  );
}
