import { SCENE_DEFS, type SceneKey } from "./scenes";
import { STYLES, type WishStyleKey } from "./styles";

/** Seedream: still preview built from the two face photos. */
export function buildPreviewPrompt(input: { scene: SceneKey; style: WishStyleKey }): string {
  const scene = SCENE_DEFS[input.scene];
  const style = STYLES[input.style];
  return [
    "Photorealistic vertical photo of exactly two people celebrating New Year's Eve together, both looking at the camera.",
    "The person on the left is the person from image 1, the person on the right is the person from image 2:",
    "preserve their exact faces, identity, skin tone, age and hair.",
    `They are ${scene.setting}.`,
    `They are ${style.look}.`,
    "Cinematic lighting, sharp focus on faces, rich gold and midnight-blue color grade, no text, no watermark.",
  ].join(" ");
}

/**
 * Video model: animate the approved preview still (used as first frame).
 * No voices (the user's message travels as text with the link) and no lettering:
 * "Happy New Year" is stamped on afterwards (finish.ts) so it is never misspelled.
 */
export function buildVideoPrompt(input: { scene: SceneKey; style: WishStyleKey }): string {
  const scene = SCENE_DEFS[input.scene];
  const style = STYLES[input.style];
  return [
    "A New Year's Eve video starting exactly from @Image1. Keep both people's faces identical to the image for the whole clip.",
    "Camera: a steady medium close-up as in the image. Both faces stay large in frame the whole time: never zoom out, pull back or cut.",
    "Objects they hold stay in their hands and keep their shape.",
    `Setting: ${scene.setting}, fireworks bursting continuously in the sky.`,
    `Action: ${style.motion}.`,
    "Audio: only fireworks booming and crackling, with festive party ambience.",
    "Absolutely no voices: nobody speaks, sings or shouts, mouths do not form words, no narration.",
    "No added text, lettering or subtitles.",
  ].join(" ");
}
