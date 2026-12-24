"use client";

import { useRef, useState } from "react";

const KNOB = 44;

/**
 * Slide the knob to the right to switch on, back to the left to switch off.
 * A keyboard toggles it with Enter or Space, a screen reader hears a switch.
 */
export function SwipeToggle({ on, onChange, label, onLabel }: { on: boolean; onChange: (on: boolean) => void; label: string; onLabel: string }) {
  const track = useRef<HTMLButtonElement>(null);
  const start = useRef<number | null>(null);
  const [drag, setDrag] = useState<number | null>(null);

  const travel = () => (track.current?.clientWidth ?? KNOB) - KNOB - 8;

  function move(x: number) {
    if (start.current === null) return;
    const from = on ? travel() : 0;
    setDrag(Math.min(travel(), Math.max(0, from + x - start.current)));
  }

  function end() {
    if (drag !== null) {
      // Most of the way across counts.
      const next = drag > travel() * (on ? 0.4 : 0.6);
      if (next !== on) onChange(next);
    }
    start.current = null;
    setDrag(null);
  }

  const offset = drag !== null ? `${drag}px` : on ? "calc(100cqw - 100% - 8px)" : "0px";

  return (
    <button
      ref={track}
      type="button"
      role="switch"
      aria-checked={on}
      // detail 0 means the click came from the keyboard: a tap alone does nothing.
      onClick={(e) => e.detail === 0 && onChange(!on)}
      onPointerDown={(e) => {
        start.current = e.clientX;
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => move(e.clientX)}
      onPointerUp={end}
      onPointerCancel={end}
      className={`relative flex h-[54px] w-full cursor-grab touch-pan-y select-none items-center rounded-full border p-1 transition-colors [container-type:inline-size] ${
        on ? "border-gold-400 bg-gold-400/15" : "border-white/15 bg-white/5"
      }`}
    >
      <span className={`pointer-events-none absolute inset-0 grid place-items-center px-14 text-sm font-semibold ${on ? "text-gold-300" : "text-champagne/70"}`}>
        {on ? onLabel : label}
      </span>
      <span
        className={`relative grid h-11 w-11 place-items-center rounded-full bg-gold-400 text-night-950 ${drag === null ? "transition-transform duration-300" : ""}`}
        style={{ transform: `translateX(${offset})` }}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d={on ? "M5 13l4 4L19 7" : "M9 5l7 7-7 7"} />
        </svg>
      </span>
    </button>
  );
}
