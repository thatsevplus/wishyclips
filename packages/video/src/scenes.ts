// Client-safe. Every scene has fireworks.

export const SCENES = ["PARIS", "NEW_YORK", "SYDNEY", "ALPINE_CHALET", "TROPICAL_BEACH"] as const;
export type SceneKey = (typeof SCENES)[number];

export interface SceneDefinition {
  key: SceneKey;
  label: string;
  emoji: string;
  blurb: string;
  /** CSS gradient shown behind (or instead of) the picture. */
  gradient: string;
  /** Faded background picture: apps/web/public/scenes/<file>. */
  image: string;
  /** Prompt used by scripts/generate-scene-images.ts (no people). */
  imagePrompt: string;
  setting: string;
}

export const SCENE_DEFS: Record<SceneKey, SceneDefinition> = {
  PARIS: {
    key: "PARIS",
    label: "Paris rooftop",
    emoji: "🗼",
    blurb: "Eiffel Tower sparkling at midnight",
    gradient: "linear-gradient(135deg,#1b1f5e,#c9a24d)",
    image: "/scenes/paris.jpg",
    imagePrompt: "Paris rooftop terrace at midnight on New Year's Eve, sparkling Eiffel Tower, huge gold fireworks over the skyline",
    setting: "on a Parisian rooftop at midnight, the sparkling Eiffel Tower behind them, huge gold and white fireworks bursting over the Paris skyline",
  },
  NEW_YORK: {
    key: "NEW_YORK",
    label: "Times Square",
    emoji: "🗽",
    blurb: "Ball drop, confetti storm",
    gradient: "linear-gradient(135deg,#2a0b3d,#ff5d8f)",
    image: "/scenes/new-york.jpg",
    imagePrompt: "Times Square New York at midnight on New Year's Eve, glowing billboards, confetti in the air, fireworks above skyscrapers",
    setting: "in Times Square New York at the midnight ball drop, giant glowing billboards, a storm of confetti, fireworks exploding above the skyscrapers",
  },
  SYDNEY: {
    key: "SYDNEY",
    label: "Sydney Harbour",
    emoji: "🌉",
    blurb: "Fireworks over the bridge",
    gradient: "linear-gradient(135deg,#06244a,#2fb5d6)",
    image: "/scenes/sydney.jpg",
    imagePrompt: "Sydney Harbour at midnight on New Year's Eve, Harbour Bridge and Opera House, spectacular fireworks over the water",
    setting: "on a terrace by Sydney Harbour, the Harbour Bridge and Opera House lit up behind them, spectacular fireworks cascading over the water",
  },
  ALPINE_CHALET: {
    key: "ALPINE_CHALET",
    label: "Snowy chalet",
    emoji: "🏔️",
    blurb: "Snow, fairy lights, mountain fireworks",
    gradient: "linear-gradient(135deg,#1c2d4f,#a9c7ff)",
    image: "/scenes/alpine-chalet.jpg",
    imagePrompt: "snowy alpine chalet terrace at night with warm fairy lights, falling snow, colorful fireworks over snowy mountain peaks",
    setting: "on the snowy terrace of a cozy alpine chalet with warm fairy lights, snowflakes falling, colorful fireworks lighting up the snowy mountain peaks",
  },
  TROPICAL_BEACH: {
    key: "TROPICAL_BEACH",
    label: "Tropical beach",
    emoji: "🌴",
    blurb: "Palm trees, warm night, ocean fireworks",
    gradient: "linear-gradient(135deg,#08303a,#ff9f45)",
    image: "/scenes/tropical-beach.jpg",
    imagePrompt: "tropical beach at night with palm trees, string lights and a bonfire, vibrant fireworks reflecting on the ocean",
    setting: "on a tropical beach at night with palm trees, string lights and a bonfire, vibrant fireworks reflecting on the ocean",
  },
};

export const SCENE_LIST = SCENES.map((k) => SCENE_DEFS[k]);
