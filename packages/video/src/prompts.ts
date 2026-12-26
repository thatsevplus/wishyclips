import { SCENE_DEFS, type SceneKey } from "./scenes";
import { STYLES, type WishStyleKey } from "./styles";

const NATURAL_FACES =
  "Faces stay natural and lifelike: any smile is relaxed and genuine, with normal teeth and eyes, never stretched, frozen or distorted.";

const VOICE_MATCH =
  "Each voice matches the person speaking, as they appear in the image: a man speaks with a male voice and a woman with a female voice. " +
  "Two men are two male voices, two women are two female voices, a man and a woman are one male and one female voice.";

const SAME_FACES =
  "Keep each face exactly as it is in the picture: same face shape, eyes, eyebrows, nose, mouth, teeth, jaw, skin texture, freckles, moles, wrinkles and hairline. " +
  "Do not beautify, smooth, slim, rejuvenate or restyle a face.";

/** Image models tend to draw party blowouts backwards unless both ends are described. */
const PARTY_HORN =
  "Party blowout horns are held the right way round: only the short thin plain mouthpiece is between the lips, " +
  "and the colourful paper tube starts right after it and extends away from the face towards the side, ending in a flat spiral curl at the far tip, the end furthest from the mouth. " +
  "The curled end is never at the mouth, and the horn is never a cone or trumpet and never points straight at the camera.";

/** Extra rule for the looks that include a party horn. */
const hornRule = (look: string) => (look.includes("party horn") ? [PARTY_HORN] : []);

/** Muse Image: still preview built from the two face photos. */
export function buildPreviewPrompt(input: { scene: SceneKey; style: WishStyleKey }): string {
  const scene = SCENE_DEFS[input.scene];
  const style = STYLES[input.style];
  return [
    "Photorealistic vertical photo of exactly two people celebrating New Year's Eve together, both looking at the camera.",
    "The person on the left is the person from image 1, the person on the right is the person from image 2:",
    "preserve their exact faces, identity, skin tone, age and hair.",
    SAME_FACES,
    `They are ${scene.setting}.`,
    `They are ${style.look}.`,
    ...hornRule(style.look),
    NATURAL_FACES,
    "Cinematic lighting, sharp focus on faces, rich gold and midnight-blue color grade, no text, no watermark.",
  ].join(" ");
}

/**
 * Video model: animate the approved preview still (used as first frame).
 * The two people cheer "Happy New Year!" out loud (the voices are generated with the video),
 * but nothing is written on screen: the lettering is stamped on afterwards (finish.ts)
 * so it is never misspelled.
 * `firstFrameRef` is how the model refers to the still: "@Image1" for Muse, "the first frame" for Kling.
 */
export function buildVideoPrompt(input: { scene: SceneKey; style: WishStyleKey; firstFrameRef?: string }): string {
  const scene = SCENE_DEFS[input.scene];
  const style = STYLES[input.style];
  return [
    `A New Year's Eve video starting exactly from ${input.firstFrameRef ?? "@Image1"}. Keep both people's faces identical to the image for the whole clip.`,
    "Identity is the priority over any action: same face shape, eyes, nose, mouth, skin, age, hair, facial hair and glasses in every frame, with no morphing, beautifying or swapping.",
    SAME_FACES,
    "Faces stay turned towards the camera and are never covered by hands, props, confetti or champagne spray.",
    "Camera: a steady medium close-up as in the image. Both faces stay large in frame the whole time: never zoom out, pull back or cut.",
    "Objects they hold stay in their hands and keep their shape.",
    `Setting: ${scene.setting}, fireworks bursting continuously in the sky.`,
    `Action: ${style.motion}.`,
    ...hornRule(style.look),
    NATURAL_FACES,
    `Audio: fireworks booming and crackling${style.sound ? `, ${style.sound}` : ""}, festive party ambience and a crowd cheering around them.`,
    `Voices: ${style.voice} Their lips move in sync with the words.`,
    VOICE_MATCH,
    "No other words, no narration, no singing, no music.",
    "No added text, lettering or subtitles.",
  ].join(" ");
}
