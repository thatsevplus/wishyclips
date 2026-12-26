"use client";

import { useEffect, useState } from "react";

const LINES = ["It won't take long…", "You'll get the result in your inbox too…", "Few more seconds…"];
const EVERY_MS = 4000;

/** What to read while a video is made: each line fades into the next, the last one stays. */
export function WaitingLines() {
  const [line, setLine] = useState(0);

  useEffect(() => {
    if (line === LINES.length - 1) return;
    const t = setTimeout(() => setLine((i) => i + 1), EVERY_MS);
    return () => clearTimeout(t);
  }, [line]);

  return (
    <p key={line} aria-live="polite" className="animate-fade-up px-4 text-center text-sm text-champagne">
      {LINES[line]}
    </p>
  );
}
