// Client-safe: no Replicate import here, so the UI can use these lists.

export const WISH_STYLES = ["UNHINGED", "GOOFY", "WARM", "CINEMATIC", "DAMN_SERIOUS"] as const;
export type WishStyleKey = (typeof WISH_STYLES)[number];

export interface StyleDefinition {
  key: WishStyleKey;
  /** Position on the funny → serious slider, 1..5 */
  level: 1 | 2 | 3 | 4 | 5;
  label: string;
  emoji: string;
  tagline: string;
  /** Still preview: outfits, expressions, props. */
  look: string;
  /** Video: what happens during the 5 seconds. */
  motion: string;
}

export const STYLES: Record<WishStyleKey, StyleDefinition> = {
  UNHINGED: {
    key: "UNHINGED",
    level: 1,
    label: "Unhinged",
    emoji: "🤪",
    tagline: "Pure chaos, zero dignity",
    look: "wearing oversized glittery party hats and giant novelty New Year glasses, wildly exaggerated goofy faces, cheeks puffed, holding a shaking champagne bottle",
    motion: "the champagne bottle pops and sprays them both, they burst into wild silent laughter and do a ridiculous synchronized shoulder shimmy, confetti cannons fire behind them, cartoonish energy",
  },
  GOOFY: {
    key: "GOOFY",
    level: 2,
    label: "Goofy",
    emoji: "😄",
    tagline: "Silly, sweet and a bit dorky",
    look: "wearing shiny party hats and colorful streamers, big silly grins, blowing party horns",
    motion: "one gets a streamer stuck on their face, they both crack up and clink glasses, playful handheld camera",
  },
  WARM: {
    key: "WARM",
    level: 3,
    label: "Heartwarming",
    emoji: "🥂",
    tagline: "Hugs, sparkles and good vibes",
    look: "dressed in cozy elegant winter outfits, warm genuine smiles, holding sparklers and champagne glasses",
    motion: "they smile at each other, then turn to camera and raise their glasses as the fireworks bloom, gentle slow dolly-in",
  },
  CINEMATIC: {
    key: "CINEMATIC",
    level: 4,
    label: "Cinematic",
    emoji: "🎬",
    tagline: "Blockbuster trailer energy",
    look: "in glamorous black-tie evening wear, confident hero poses, wind in their hair, lit by golden firework light",
    motion: "they turn to the camera in slow motion as a giant firework explodes behind them, golden sparks raining down, anamorphic lens flares",
  },
  DAMN_SERIOUS: {
    key: "DAMN_SERIOUS",
    level: 5,
    label: "Corporate",
    emoji: "💼",
    tagline: "Presidential address. No smiling.",
    look: "in dark formal suits, standing perfectly still with grave, solemn, deadpan expressions, hands folded, one tiny party horn held with great dignity",
    motion: "they stare into the camera with total seriousness, a single firework pops behind them, they do not react, very subtle push-in, static symmetrical framing",
  },
};

/** Example still of each vibe, in apps/web/public/demo. */
export const vibeImage = (key: WishStyleKey) => `/demo/${key.toLowerCase().replace("_", "-")}.jpg`;

export const STYLE_LIST = WISH_STYLES.map((k) => STYLES[k]);

export function styleFromLevel(level: number): StyleDefinition {
  return STYLE_LIST.find((s) => s.level === level) ?? STYLES.WARM;
}
