"use client";

import { useEffect, useState } from "react";

const LINES = ["It won't take long…", "Your video in your inbox…", "Few more seconds…"];
/** How long each line stays, and how long it takes to fade out before the next one. */
const EVERY_MS = 12_000;
const FADE_MS = 700;

/** What to read while a video is made: each line fades into the next, the last one stays. */
export function WaitingLines() {
  const [line, setLine] = useState(0);

  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (line === LINES.length - 1) return;
    const out = setTimeout(() => setLeaving(true), EVERY_MS - FADE_MS);
    const next = setTimeout(() => {
      setLine((i) => i + 1);
      setLeaving(false);
    }, EVERY_MS);
    return () => {
      clearTimeout(out);
      clearTimeout(next);
    };
  }, [line]);

  return (
    <p
      key={line}
      aria-live="polite"
      className={`px-4 text-center text-sm text-champagne ${leaving ? "animate-fade-out" : "animate-fade-up"}`}
      style={leaving ? { animationDuration: `${FADE_MS}ms` } : undefined}
    >
      {LINES[line]}
    </p>
  );
}
