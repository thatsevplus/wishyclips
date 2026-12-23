"use client";

import { OPEN_STUDIO_EVENT } from "./Studio";

/** Hero CTA: opens the builder (fade-in) and scrolls to it. */
export function TryForFree({ className = "" }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_STUDIO_EVENT))}
      className={`btn btn-primary ${className}`}
    >
      Try for free
    </button>
  );
}
