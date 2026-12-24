// The "Happy New Year <year>" styles stamped on the video.
// Pictures: apps/web/public/lettering/<image>.png, drawn by packages/video/scripts/generate-lettering.ts.

export const LETTERINGS = ["GOLD", "DECO", "SPARKLER", "CONFETTI"] as const;
export type LetteringKey = (typeof LETTERINGS)[number];

export const LETTERING_DEFS: Record<LetteringKey, { label: string; image: string }> = {
  GOLD: { label: "Golden script", image: "/lettering/gold.png" },
  DECO: { label: "Midnight deco", image: "/lettering/deco.png" },
  SPARKLER: { label: "Sparkler", image: "/lettering/sparkler.png" },
  CONFETTI: { label: "Confetti pop", image: "/lettering/confetti.png" },
};

/** Anything unknown (older carts, older rows) falls back to the golden script. */
export const toLettering = (value: unknown): LetteringKey =>
  LETTERINGS.includes(value as LetteringKey) ? (value as LetteringKey) : "GOLD";
