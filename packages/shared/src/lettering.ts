// The "Happy New Year <year>" styles stamped on the video.
// Pictures: apps/web/public/lettering/<image>.png, drawn by packages/video/scripts/generate-lettering.ts.

export const LETTERINGS = ["GOLD", "NEON", "PARTY", "CLASSIC"] as const;
export type LetteringKey = (typeof LETTERINGS)[number];

export const LETTERING_DEFS: Record<LetteringKey, { label: string; image: string }> = {
  GOLD: { label: "Golden script", image: "/lettering/gold.png" },
  NEON: { label: "Neon night", image: "/lettering/neon.png" },
  PARTY: { label: "Big party", image: "/lettering/party.png" },
  CLASSIC: { label: "Classic", image: "/lettering/classic.png" },
};

/** Anything unknown (older carts, older rows) falls back to the golden script. */
export const toLettering = (value: unknown): LetteringKey =>
  LETTERINGS.includes(value as LetteringKey) ? (value as LetteringKey) : "GOLD";
