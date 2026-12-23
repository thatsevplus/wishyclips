"use client";

import { useState } from "react";
import { MAX_MESSAGE_CHARS, shareText, whatsappUrl } from "@bestwishes/shared";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";

interface Props {
  url: string;
  videoUrl: string;
  fromName: string;
  toName?: string | null;
  initialMessage?: string | null;
  /** Buyer only: keep the message, so the midnight reminder carries it too. */
  onSaveMessage?: (text: string) => void;
}

/**
 * What you can do with a finished video: send it on WhatsApp, download it or copy
 * its link. "Other apps" opens the phone's share sheet.
 */
export function ShareSheet({ url, videoUrl, fromName, toName, initialMessage, onSaveMessage }: Props) {
  const [message, setMessage] = useState(initialMessage ?? "");
  const [copied, setCopied] = useState(false);

  const full = shareText({ message, fromName, toName, url });
  const text = full.slice(0, -url.length).trim();

  async function otherApps() {
    if (!navigator.share) return copy();
    try {
      // Prefer sending the video itself so it plays inline in the chat.
      try {
        const blob = await fetch(videoUrl).then((r) => r.blob());
        const file = new File([blob], "happy-new-year.mp4", { type: "video/mp4" });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], text: full });
          return;
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
      }
      await navigator.share({ title: "Happy New Year! 🎆", text, url });
    } catch {
      /* user cancelled */
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex w-full flex-col gap-2">
      <textarea
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        onBlur={() => onSaveMessage?.(message)}
        placeholder="Write your message…"
        maxLength={MAX_MESSAGE_CHARS}
        rows={2}
        aria-label="Message sent with the video"
        className="glass resize-none rounded-xl px-4 py-3 text-left text-base text-champagne placeholder:text-champagne/40 focus:border-gold-400/70 focus:outline-none"
      />
      <a
        href={whatsappUrl(full)}
        target="_blank"
        rel="noopener noreferrer"
        className="btn w-full bg-[#25D366] text-night-950 hover:bg-[#34e374]"
      >
        <WhatsAppIcon className="h-5 w-5" />
        Send on WhatsApp
      </a>
      <div className="grid grid-cols-2 gap-2">
        <a href={videoUrl} download="happy-new-year.mp4" className="btn btn-ghost whitespace-nowrap px-2 text-sm">
          ⬇ Download
        </a>
        <button type="button" onClick={copy} className="btn btn-ghost whitespace-nowrap px-2 text-sm">
          {copied ? "Copied ✓" : "🔗 Copy link"}
        </button>
      </div>
      <button type="button" onClick={otherApps} className="mt-1 text-xs text-champagne/50 underline hover:text-champagne">
        Other apps
      </button>
    </div>
  );
}
