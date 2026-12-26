// Client-safe: no API client here, so the UI can use these lists.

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
  /** Extra sound on top of the fireworks. */
  sound?: string;
  /** How the two people say "Happy New Year!" out loud (generated with the video). */
  voice: string;
}

export const STYLES: Record<WishStyleKey, StyleDefinition> = {
  UNHINGED: {
    key: "UNHINGED",
    level: 1,
    label: "Unhinged",
    emoji: "🤪",
    tagline: "Pure chaos, zero dignity",
    look: "wearing oversized glittery party hats and giant novelty New Year glasses, laughing their heads off, hair a mess, covered in confetti, holding a shaking champagne bottle",
    motion: "the champagne bottle explodes and soaks them both, they lose it completely with wild laughter, jumping and flailing in a ridiculous dance, party hats flying off, confetti cannons blasting from all sides, total cartoonish chaos",
    voice: "both scream \"HAPPY NEW YEAR!\" together at the top of their lungs, then howl with laughter.",
  },
  GOOFY: {
    key: "GOOFY",
    level: 2,
    label: "Goofy",
    emoji: "😄",
    tagline: "Light, playful, a bit dorky",
    look: "neatly dressed, each wearing one small paper party hat, relaxed natural smiles, each holding a colorful paper party horn blowout in one hand near their mouth",
    motion: "they both blow their party horns so the paper tubes unroll and curl back, lower them, share a soft chuckle and blow once more; calm, small movements, steady camera",
    sound: "two paper party horns tooting clearly each time they are blown",
    voice: "between two toots they say \"Happy New Year!\" together in a cheerful, slightly dorky voice, then chuckle.",
  },
  WARM: {
    key: "WARM",
    level: 3,
    label: "Heartwarming",
    emoji: "🥂",
    tagline: "Hugs, sparkles and good vibes",
    look: "dressed in cozy elegant winter outfits, warm genuine smiles, holding sparklers and champagne glasses",
    motion: "they smile at each other, then turn to camera and raise their glasses as the fireworks bloom, gentle slow dolly-in",
    voice: "they turn to the camera and warmly say \"Happy New Year!\" together, followed by a soft happy laugh.",
  },
  CINEMATIC: {
    key: "CINEMATIC",
    level: 4,
    label: "Cinematic",
    emoji: "🎬",
    tagline: "Blockbuster trailer energy",
    look: "in glamorous black-tie evening wear, confident hero poses, wind in their hair, lit by golden firework light",
    motion: "they turn to the camera in slow motion as a giant firework explodes behind them, golden sparks raining down, anamorphic lens flares",
    voice: "one of them says \"Happy New Year.\" in a low, confident movie-trailer voice, the other smirks.",
  },
  DAMN_SERIOUS: {
    key: "DAMN_SERIOUS",
    level: 5,
    label: "Corporate",
    emoji: "💼",
    tagline: "Presidential address. No smiling.",
    look: "in dark formal suits, standing perfectly still with grave, solemn, deadpan expressions, hands folded, one tiny party horn held with great dignity",
    motion: "they stare into the camera with total seriousness, a single firework pops behind them, they do not react, very subtle push-in, static symmetrical framing",
    voice: "they say \"Happy New Year.\" perfectly in unison, in a flat, solemn monotone, with no smile at all.",
  },
};

/** Example still of each vibe, in apps/web/public/demo. */
export const vibeImage = (key: WishStyleKey) => `/demo/${key.toLowerCase().replace("_", "-")}.jpg`;

export const STYLE_LIST = WISH_STYLES.map((k) => STYLES[k]);

export function styleFromLevel(level: number): StyleDefinition {
  return STYLE_LIST.find((s) => s.level === level) ?? STYLES.WARM;
}
