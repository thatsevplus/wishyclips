"use client";

import { useEffect, useState } from "react";

function target(now: Date) {
  // Count down to Jan 1 of the upcoming year (local time).
  const year = now.getMonth() === 0 && now.getDate() === 1 ? now.getFullYear() : now.getFullYear() + 1;
  return new Date(year, 0, 1);
}

export function Countdown() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  // Same height before and after hydration, so the navbar doesn't jump.
  if (!now) return <div className="h-9" />;

  const t = target(now);
  const diff = Math.max(0, t.getTime() - now.getTime());
  const pill = "glass flex h-9 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm";

  if (diff === 0 || (now.getMonth() === 0 && now.getDate() === 1)) {
    return <p className={`${pill} font-display text-gold-300`}>🎆 Happy {t.getFullYear()}!</p>;
  }

  const units = [
    ["d", Math.floor(diff / 86_400_000)],
    ["h", Math.floor(diff / 3_600_000) % 24],
    ["m", Math.floor(diff / 60_000) % 60],
    ["s", Math.floor(diff / 1000) % 60],
  ] as const;

  return (
    <div className={pill} role="timer" aria-label={`Countdown to ${t.getFullYear()}`}>
      <span aria-hidden>🎆</span>
      {units.map(([label, value]) => (
        <span key={label} className="tabular-nums">
          <span className="font-semibold text-gold-300">{String(value).padStart(2, "0")}</span>
          <span className="text-champagne/50">{label}</span>
        </span>
      ))}
    </div>
  );
}
