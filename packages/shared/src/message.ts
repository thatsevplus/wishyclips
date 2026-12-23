/** Text sent along with the video link (never spoken or drawn in the video). */
export const MAX_MESSAGE_CHARS = 280;
export const DEFAULT_MESSAGE = "Happy New Year! 🎆";

/** What the recipient reads: the sender's message (or a default), their name and the link. */
export function shareText(input: { message?: string | null; fromName: string; toName?: string | null; url: string }) {
  const message = input.message?.trim() || `${input.toName ? `${input.toName}, ` : ""}${DEFAULT_MESSAGE}`;
  return `${message}\n— ${input.fromName} ${input.url}`;
}

export const whatsappUrl = (text: string) => `https://wa.me/?text=${encodeURIComponent(text)}`;
