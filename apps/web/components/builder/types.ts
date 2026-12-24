import type { LetteringKey } from "@bestwishes/shared";
import type { SceneKey } from "@bestwishes/video/scenes";

export type PreviewStatus = "NONE" | "PROCESSING" | "READY" | "FAILED";

export interface Item {
  key: string;
  slug?: string;
  /** Local files (not persisted). */
  photos: [File | null, File | null];
  photoPreviews: [string | null, string | null];
  scene: SceneKey;
  level: number;
  lettering: LetteringKey;
  fromName: string;
  toName: string;
  message: string;
  previewStatus: PreviewStatus;
  previewUrl: string | null;
  attemptsLeft: number;
  /** Scene/vibe/photos changed since the last preview. */
  stale: boolean;
  editing: boolean;
}

/** Shape returned by /api/wishes. */
export interface WishResponse {
  slug: string;
  position: number;
  scene: SceneKey;
  fromName: string;
  toName: string | null;
  message: string | null;
  previewStatus: PreviewStatus;
  previewUrl: string | null;
  previewAttemptsLeft: number;
  status: string;
  videoUrl: string | null;
  error: string | null;
}

export function browserTimeZone() {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return "UTC";
  }
}

let counter = 0;
export function newItem(partial: Partial<Item> = {}): Item {
  return {
    key: `item-${Date.now()}-${counter++}`,
    photos: [null, null],
    photoPreviews: [null, null],
    scene: "PARIS",
    level: 1,
    lettering: "GOLD",
    fromName: "",
    toName: "",
    message: "",
    previewStatus: "NONE",
    previewUrl: null,
    attemptsLeft: 4,
    stale: false,
    editing: true,
    ...partial,
  };
}
